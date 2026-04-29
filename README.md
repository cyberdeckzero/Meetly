# Meeting Intelligence Platform

Production-grade mini SaaS for uploading meeting transcripts, generating structured AI outputs, and running semantic search across stored meetings.

## What It Does

- Upload `.txt` and text-based `.pdf` meeting transcripts up to 10 MB
- Extract clean transcript text and persist the raw meeting record
- Generate:
  - executive summary
  - key decisions
  - action items with owner, deadline, status, and source quote
- Ask grounded questions against a single meeting
- Search semantically across the full meeting archive
- Return citation-backed answers sourced from transcript chunks and generated artifacts

## Monorepo Layout

```text
apps/web                  Main Next.js app: pages and UI
apps/api                  Standalone API app: HTTP routes, parsing, services, rate limits
packages/ai               Prompting, structured generation, embeddings, provider boundary
packages/config           Typed environment parsing
packages/db               PostgreSQL schema, Drizzle config, repositories
packages/validation       Shared Zod contracts
docs/architecture.md      Architecture notes
```

## Stack

- Frontend: Next.js App Router, React 19, TypeScript
- Backend: standalone Node API app using Fetch Request/Response handlers
- Queue: BullMQ with Redis for background meeting processing
- Database: PostgreSQL with `pgvector`
- ORM: Drizzle ORM
- AI: Vercel AI SDK with **Ollama + Gemma 4** (primary), OpenRouter and Gemini (fallbacks), plus Hugging Face or OpenAI-compatible embeddings for RAG
- Testing: Vitest, Testing Library
- Monorepo: Turborepo, pnpm

## Main Routes

- `/`: main dashboard for upload, cross-meeting search, and meeting archive
- `/meetings/[meetingId]`: meeting detail page with summary, transcript, and meeting-specific Q&A
- `POST /meetings`: upload and process a transcript
- `GET /meetings`: list stored meetings
- `POST /meetings/[meetingId]/questions`: ask a question about one meeting
- `POST /meetings/[meetingId]/summary`: regenerate stored meeting intelligence
- `POST /search`: search semantically across stored meetings

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` in the repo root and fill in:

```bash
DATABASE_URL=
REDIS_URL=redis://localhost:6379
OLLAMA_BASE_URL=http://localhost:11434
AI_SUMMARY_PROVIDER=ollama
AI_SUMMARY_MODEL=gemma4:31b-cloud
AI_ANSWER_PROVIDER=ollama
AI_ANSWER_MODEL=gemma4:31b-cloud
AI_EMBEDDING_PROVIDER=huggingface
AI_EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
AI_EMBEDDING_DIMENSIONS=384
OLLAMA_SUMMARY_MODEL=gemma4:31b-cloud
OLLAMA_ANSWER_MODEL=gemma4:31b-cloud
OPENROUTER_API_KEY=
OPENROUTER_MODEL=google/gemini-2.5-flash
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
HUGGINGFACE_API_KEY=
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
API_PORT=3001
API_URL=http://localhost:3001
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_TRUSTED_ORIGINS=http://localhost:3000,http://localhost:3001
```

**AI Model Setup:**
- `AI_SUMMARY_PROVIDER` / `AI_ANSWER_PROVIDER`: `ollama`, `openrouter`, or `gemini`.
- `AI_SUMMARY_MODEL` / `AI_ANSWER_MODEL`: model ids for the selected providers.
- `AI_EMBEDDING_PROVIDER`: `huggingface` or `openai`.
- `AI_EMBEDDING_MODEL`: embedding model id for the selected provider.
- `AI_EMBEDDING_DIMENSIONS`: must match the pgvector column dimensions. The current migrations use `384`.
- `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_EMBEDDING_MODEL`: OpenAI-compatible embedding configuration. Use a 384-dimensional model or update the pgvector migration/dimension config together.
- `API_URL`: server-side web/API proxy URL for the standalone API service.
- `NEXT_PUBLIC_API_BASE_URL`: browser-visible API URL used by client-side fetches.
- `BETTER_AUTH_SECRET`: required in production and must be at least 32 characters.
- `BETTER_AUTH_URL`: canonical web app URL, also used as the default API CORS origin.
- `OLLAMA_SUMMARY_MODEL`, `OLLAMA_ANSWER_MODEL`, and `EMBEDDING_MODEL` remain supported as backwards-compatible fallbacks.
- Custom providers can be injected in code with `createMeetingAiLayer` and `setMeetingAiLayer` from `@meeting-intelligence/ai`.

### 3. Start Ollama

Start the Ollama service with Gemma 4 model:

```bash
docker compose up -d ollama
```

This starts an Ollama container on port `11434`. The first run will download the Gemma 4 model (~9GB). The container includes a healthcheck that waits for the model to be ready.

To verify Ollama is running:
```bash
curl http://localhost:11434/api/tags
```

### 4. Prepare PostgreSQL and Redis

Start the included pgvector-enabled PostgreSQL and Redis services:

```bash
docker compose up -d db redis
```

### 5. Run database migrations

```bash
pnpm db:generate
pnpm db:migrate
```

### 6. Start development

```bash
pnpm dev
```

The app runs at `http://localhost:3000`.
The API runs at `http://localhost:3001`.
The API dev process also starts a BullMQ worker for meeting processing jobs.

## Scripts

- `pnpm dev`
- `pnpm build`
- `pnpm lint`
- `pnpm test`
- `pnpm check-types`
- `pnpm db:generate`
- `pnpm db:migrate`
- `pnpm deploy:migrate`
- `pnpm start:web`
- `pnpm start:api`
- `pnpm start:worker`

## Architecture Summary

The codebase is intentionally separated by responsibility:

- The API app handles HTTP concerns, validation entry points, rate limiting, and error mapping.
- API service modules own orchestration for upload processing and retrieval-based question answering.
- The AI package owns provider routing, prompts, structured output schemas, and embeddings.
- The DB package owns persistence, vector search, and schema definitions.
- The validation package owns reusable contracts for uploads, summaries, and questions.
- The config package owns environment parsing.

This keeps the web UI separated from API runtime concerns while still sharing internal packages.

## AI Pipeline

1. Validate file metadata and extract normalized transcript text.
2. Store the meeting with `processing` status.
3. Enqueue a BullMQ `process-meeting` job in Redis.
4. Generate structured meeting intelligence from the transcript using the language model.
5. Save summary JSON and action items, then mark the meeting `summary_ready`.
6. Chunk the transcript, append generated artifacts, and embed the retrieval corpus with the configured embedding provider.
7. Persist embeddings and mark the meeting `ready`.
8. For Q&A, embed the user question, retrieve the closest stored documents, and generate a citation-backed answer using the language model.

## Security Notes

- File type and size validation happen before parsing.
- TXT and text-based PDF parsing are handled server-side only. Scanned/image PDFs require OCR and are outside this version.
- Transcript text is treated as untrusted prompt input.
- Question input is sanitized for prompt-injection patterns before retrieval.
- Answers are constrained to retrieved context and must return citations.
- API keys remain server-side.
- Redis-backed rate limiting protects upload, regeneration, and search routes outside tests, with in-memory fallback if Redis is unavailable.

## Testing

Run:

```bash
pnpm test
pnpm check-types
pnpm lint
```

## Deployment Notes

- Target deployment: run web, API, and worker as separate services.
- Required backing services: PostgreSQL with `pgvector` and Redis.
- Release step: run `pnpm deploy:migrate` before serving production traffic.
- Web service: build with `pnpm build`, then start with `pnpm start:web`.
- API service: start with `pnpm start:api`.
- Worker service: start one or more long-running workers with `pnpm start:worker`; uploads stay in `processing` until a worker consumes the BullMQ job.
- Configure `API_URL` for server-side web routes and `NEXT_PUBLIC_API_BASE_URL` for browser calls. For same-origin proxy deployments, both can point at the public API origin.
- Set `BETTER_AUTH_URL` to the public web origin, set a 32+ character `BETTER_AUTH_SECRET`, and include any additional allowed origins in `BETTER_AUTH_TRUSTED_ORIGINS`.
- Configure production AI providers explicitly. If using Ollama, `OLLAMA_BASE_URL` must point at a reachable deployed Ollama service; otherwise set `AI_SUMMARY_PROVIDER` and `AI_ANSWER_PROVIDER` to `openrouter` or `gemini` with the corresponding API key.
- Keep `AI_EMBEDDING_DIMENSIONS` aligned with the database vector column dimensions before changing embedding models.

## Scope Boundaries

- Single-tenant user accounts are supported through Better Auth; organization/workspace administration is outside this version
- Text-based PDFs only, no OCR for scanned/image PDFs
- Upload processing is asynchronous through BullMQ and requires the worker service
- Rate limiting uses Redis outside tests and falls back to memory only if Redis is unavailable

See `docs/architecture.md` for the detailed breakdown.
