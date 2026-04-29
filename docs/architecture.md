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
  - use Hugging Face embeddings by default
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
- Transcript content is treated as untrusted input in prompts.
- Question text is sanitized against common prompt-injection patterns before retrieval.
- Answer generation is grounded in retrieved documents and required to return citations.
- API keys stay server-side.
- Expensive routes use rate limiting.

## Deployment Readiness

- The web app and API app deploy separately.
- PostgreSQL must use a pgvector-capable image or managed extension.
- Database migrations are handled through Drizzle.
- For multi-instance production scale, the in-memory rate limiter should move to a distributed store such as Redis.

## Tradeoffs Accepted For This Version

- No auth or workspace isolation yet
- Synchronous upload processing
- Text-based PDFs only, no OCR
- Local in-memory rate limiting
