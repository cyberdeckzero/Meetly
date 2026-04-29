# Architecture Notes

## High-Level Shape

The platform is split into a Next.js web app and a standalone API app backed by shared internal packages:

- `apps/web`: pages and UI components
- `apps/api`: HTTP routes, upload parsing, request orchestration, rate limits
- `packages/config`: typed environment parsing
- `packages/validation`: shared Zod contracts for uploads, summaries, and questions
- `packages/ai`: prompts, structured generation, embeddings, provider boundary
- `packages/db`: PostgreSQL schema, repositories, vector search

This keeps frontend rendering separate from API/runtime concerns while still sharing validation, AI, and DB packages.

## Core Product Flows

### Upload and Summarize

1. The user uploads a `.txt` or text-based `.pdf` transcript from `/`.
2. `POST /meetings` on `apps/api` applies rate limiting and upload validation.
3. The parser extracts normalized text.
4. A `meetings` row is created with `processing` status.
5. The AI layer generates:
   - executive summary
   - key decisions
   - action items with owner, deadline, status, and source quote
6. The transcript is chunked into retrieval-sized documents.
7. Transcript chunks and generated artifacts are embedded and stored in `meeting_documents`.
8. The meeting row is updated to `ready` with stored summary JSON and action items.

In production and development, the upload request creates the meeting and enqueues background processing through BullMQ. A separate worker consumes the job and can resume from `summary_ready` if indexing fails after summary generation.

### Question One Meeting

1. The user opens `/meetings/[meetingId]`.
2. `POST /meetings/[meetingId]/questions` validates and sanitizes the question.
3. The question is embedded.
4. PostgreSQL vector search retrieves the nearest documents for that meeting only.
5. The AI layer answers using retrieved context and returns citations.

### Search Across Meetings

1. The user submits a question from the dashboard search panel.
2. `POST /search` validates and sanitizes the question.
3. The question is embedded.
4. PostgreSQL vector search retrieves the nearest documents across the full meeting archive.
5. The AI layer returns a citation-backed answer built from stored meeting documents.
6. Cross-meeting citations include meeting metadata so the UI can link back to the source meeting.

## Layer Responsibilities

### Route Layer

- Files: `apps/api/src/routes/*.ts`
- Responsibilities:
  - parse HTTP input
  - call validators/services
  - apply rate limits
  - map domain errors into HTTP responses

### Service Layer

- Files:
  - `apps/api/src/server/services/meeting-intelligence.ts`
  - `apps/api/src/server/services/meeting-question-service.ts`
- Responsibilities:
  - orchestrate parsing, summarization, chunking, embedding, and persistence
  - coordinate retrieval for per-meeting and cross-meeting search

### AI Layer

- Package: `packages/ai`
- Responsibilities:
  - own model configuration
  - expose provider interfaces for summary generation, RAG answer generation, and embeddings
  - route language generation through `ollama`, `openrouter`, or `gemini` using generic `AI_*` env vars
  - allow programmatic custom providers through `createMeetingAiLayer`
  - allow process-level provider injection through `setMeetingAiLayer`
  - use Hugging Face embeddings by default or OpenAI-compatible embeddings when configured
  - validate embedding dimensions against the configured pgvector storage dimension
  - define prompts
  - enforce structured outputs through schemas
  - generate embeddings and grounded answers

### DB Layer

- Package: `packages/db`
- Responsibilities:
  - define schema
  - write/read meeting records
  - persist retrieval documents
  - execute vector similarity search

### Validation and Config

- `packages/validation`: input and output contracts shared across routes and AI calls
- `packages/config`: environment loading and fail-fast validation

## Data Model

### `meetings`

Stores:

- meeting title
- user id for account isolation
- source filename and MIME type
- normalized raw transcript
- structured summary JSON
- action items JSON
- processing status
- timestamps

### `meeting_documents`

Stores retrieval units:

- transcript chunks
- executive summary
- individual decisions
- action items
- vector embeddings
- source references for later citations

This model allows the product to search both raw transcript content and generated meeting artifacts through the same retrieval path.

## Security Posture

- File uploads are validated for extension, MIME type, and size before parsing.
- Parsing happens on the server only.
- PDF support is text extraction only; scanned/image PDFs require OCR outside this version.
- Transcript content is treated as untrusted input in prompts.
- Question text is sanitized against common prompt-injection patterns before retrieval.
- Answer generation is grounded in retrieved documents and required to return citations.
- API keys stay server-side.
- Authenticated data routes require a Better Auth session.
- Expensive routes use Redis-backed rate limiting outside tests, with in-memory fallback if Redis is unavailable.

## Deployment Readiness

- The web app, API app, and BullMQ worker deploy as separate services.
- PostgreSQL must use a pgvector-capable image or managed extension.
- Redis is required for background jobs and production rate limiting.
- Database migrations are handled through Drizzle.
- Production release should run `pnpm deploy:migrate` before serving traffic.

## Tradeoffs Accepted For This Version

- Account-level isolation exists, but organization/workspace administration is outside this version.
- Text-based PDFs only, no OCR for scanned/image PDFs.
- API execution uses `tsx` at runtime rather than a separately emitted JavaScript bundle.
