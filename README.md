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
- AI: Vercel AI SDK with **Ollama + Gemma 4** (primary), OpenRouter and Gemini (fallbacks), and Hugging Face embeddings for RAG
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
EMBEDDING_MODEL=BAAI/bge-small-en-v1.5
API_PORT=3001
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```

**AI Model Setup:**
- `AI_SUMMARY_PROVIDER` / `AI_ANSWER_PROVIDER`: `ollama`, `openrouter`, or `gemini`.
- `AI_SUMMARY_MODEL` / `AI_ANSWER_MODEL`: model ids for the selected providers.
- `AI_EMBEDDING_PROVIDER`: currently `huggingface`.
- `AI_EMBEDDING_MODEL`: embedding model id.
- `AI_EMBEDDING_DIMENSIONS`: must match the pgvector column dimensions. The current migrations use `384`.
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
6. Chunk the transcript, append generated artifacts, and embed the retrieval corpus with Hugging Face.
7. Persist embeddings and mark the meeting `ready`.
8. For Q&A, embed the user question, retrieve the closest stored documents, and generate a citation-backed answer using the language model.

## Security Notes

- File type and size validation happen before parsing.
- TXT and text-based PDF parsing are handled server-side only.
- Transcript text is treated as untrusted prompt input.
- Question input is sanitized for prompt-injection patterns before retrieval.
- Answers are constrained to retrieved context and must return citations.
- API keys remain server-side.
- Basic in-memory rate limiting protects upload, regeneration, and search routes.

## Testing

Run:

```bash
pnpm test
pnpm check-types
pnpm lint
```

## Deployment Notes

- Target deployment: web and API as separate services
- Required backing service: PostgreSQL with `pgvector`
- Configure environment variables in Vercel before deployment
- Run database migrations before serving production traffic

## Scope Boundaries

- Single main app, no auth or tenant model in this version
- Text-based PDFs only, no OCR
- Synchronous processing on upload for simpler operations
- In-memory rate limiting is acceptable for interview-grade scope but should move to a distributed store for horizontal scale

See `docs/architecture.md` for the detailed breakdown.
