# Meeting Intelligence Architecture

## Overview

This repository is a Turborepo monorepo for a meeting intelligence SaaS MVP. The app lets a user upload a TXT/PDF transcript, extracts clean text, stores the meeting, generates AI meeting intelligence, builds a RAG index, and then lets the user ask grounded questions against the transcript and generated artifacts.

The system is split into:

- `apps/web`: Next.js frontend.
- `apps/api`: standalone backend API and BullMQ worker.
- `packages/auth`: Better Auth configuration and session management.
- `packages/db`: PostgreSQL/pgvector schema and repositories.
- `packages/ai`: summarization, embeddings, and RAG answer generation with support for multiple providers (Ollama, OpenRouter, Gemini, OpenAI).
- `packages/validation`: shared Zod schemas.
- shared config, UI, lint, and TypeScript packages.

## Runtime Architecture

```text
Browser
  |
  | sign-in / upload / question
  v
apps/web Next.js (Better Auth Client)
  |
  | HTTP + Session Headers
  v
apps/api HTTP server (Better Auth Session Validation)
  |
  | create meeting row
  v
PostgreSQL + pgvector (incl. Auth tables)
  |
  | enqueue background job
  v
Redis + BullMQ
  |
  | worker consumes job
  v
apps/api worker
  |
  | summarize with LLM (Ollama / OpenRouter / Gemini)
  | embed with retrieval model (Hugging Face / OpenAI)
  v
PostgreSQL + pgvector
```

## Upload And Processing Flow

```text
User uploads TXT/PDF
  |
  v
Backend validates file type and size
  |
  v
Parser extracts transcript text
  |
  v
Meeting row is inserted into PostgreSQL
  status = processing
  |
  v
BullMQ job is enqueued in Redis
  jobId = meeting-<meetingId>
  |
  v
Worker loads meeting
  |
  v
Summary engine generates:
  - executive summary
  - formal key decisions
  - classified items
  - action items with owner/suggestedBy/committedBy/sourceQuote
  via LLM (Ollama / OpenRouter / Gemini)
  |
  v
Meeting is updated
  status = summary_ready
  |
  v
Transcript and generated artifacts are chunked
  |
  v
Chunks are embedded with retrieval model
  - Hugging Face (BAAI/bge-small-en-v1.5)
  - OR OpenAI-compatible provider
  dimensions = 384
  |
  v
Embeddings are stored in meeting_documents
  |
  v
Meeting is updated
  status = ready
```

## Status Model

```text
processing
  Upload succeeded and the background worker has not saved summary yet.

summary_ready
  Summary/action items are available.
  RAG indexing may still be running or retrying.

ready
  Summary and RAG index are both available.

failed
  Processing failed before completion.
```

The worker can resume from `summary_ready`. If RAG indexing fails after summary generation, retrying the job reuses the saved summary and only rebuilds the RAG documents.

## RAG Question Flow

```text
User asks a question
  |
  v
Question is validated
  |
  v
Question is embedded with configured retrieval model
  |
  v
PostgreSQL pgvector similarity search retrieves relevant meeting_documents
  |
  v
Retrieved chunks are sent to the answer model (Ollama / OpenRouter / Gemini)
  |
  v
LLM returns grounded answer with citations
```

RAG uses two model categories:

- Embedding model: Hugging Face `BAAI/bge-small-en-v1.5` (default) or OpenAI-compatible model.
- Answer model: Configurable provider (Ollama, OpenRouter, or Gemini).

## AI Responsibilities

### Summarization

Summarization is generation/reasoning over the transcript. It produces structured JSON matching the shared validation schema.

Output includes:

- `executiveSummary`
- `keyDecisions`
- `classifiedItems`
- `actionItems`

Long transcripts are chunked before summarization. Chunk summaries are merged. If the model merge fails, the code preserves all chunk summaries through a deterministic fallback instead of returning only the first chunk.

### Embeddings

Embeddings convert text chunks into vectors for retrieval.

```text
text chunk
  |
  v
Hugging Face featureExtraction
  |
  v
normalized 384-dimensional vector
  |
  v
PostgreSQL vector column
```

### RAG Answers

RAG answers should be grounded in retrieved context. The answer prompt prioritizes:

- not inventing facts,
- distinguishing evidence from inference,
- citing the source chunks,
- preserving speaker/timestamp context where available.

## Database Architecture

### `meetings`

Stores the core uploaded transcript and generated meeting intelligence.

Important columns:

- `id`: UUID primary key.
- `title`: derived from uploaded file name.
- `source_file_name`: original upload file name.
- `source_file_type`: MIME type.
- `transcript`: extracted transcript text.
- `summary`: JSON meeting summary.
- `action_items`: JSON action item array.
- `status`: `processing | summary_ready | ready | failed`.
- `created_at`
- `updated_at`

### `meeting_documents`

Stores the RAG index.

Important columns:

- `id`: UUID primary key.
- `meeting_id`: FK to `meetings`.
- `kind`: `transcript_chunk | summary | decision | action_item`.
- `source_ref`: citation/source identifier.
- `chunk_index`: ordering field.
- `content`: searchable text.
- `embedding`: pgvector column with 384 dimensions.
- `created_at`

### Authentication Tables

The system uses Better Auth for session management.

- `users`: core user records.
- `sessions`: active user sessions.
- `accounts`: linked authentication accounts (email/password).
- `verifications`: email verification tokens.

## Queue Architecture

BullMQ + Redis handles asynchronous meeting processing.

```text
POST /meetings
  |
  v
createMeeting(...)
  |
  v
enqueueMeetingProcessing(meetingId)
  |
  v
BullMQ queue: meeting-processing
  |
  v
Worker job: process-meeting
  |
  v
processMeetingIntelligence(meetingId)
```

Queue settings:

- Attempts: `3`
- Backoff: exponential, `5s`
- Completed jobs retained by age/count.
- Failed jobs retained by age/count.
- Job IDs use `meeting-<uuid>` because BullMQ rejects `:` in custom IDs.

## Security Architecture

Security controls are applied at API boundaries, parser boundaries, and model boundaries.

```text
HTTP request
  |
  v
rate limit by route scope + client IP
  |
  v
route/controller validation
  |
  v
file validation and parser safety checks
  |
  v
service layer
  |
  v
AI prompts with untrusted-data boundaries
```

Implemented controls:

- **Authentication:** Better Auth handles secure email/password sign-in, session persistence, and CSRF protection.
- **Session Enforcement:** The API validates session headers/cookies on all data-access routes.
- **Authorization:** Meetings are currently public once uploaded, but the schema supports future multi-tenant isolation.
- Upload validation checks file size, extension, MIME type, PDF magic bytes, and binary text payloads.
- API route params and JSON bodies are validated before service calls.
- Rate limiting uses Redis in runtime environments and an in-memory fallback for tests/local Redis failure.
- API responses include `nosniff`, `no-store`, `no-referrer`, and `DENY` frame headers.
- Error responses expose public messages only; unexpected internal/provider errors are replaced with generic messages.
- Worker and server logs redact common API key/token patterns.
- Summary and RAG prompts wrap transcript/question/context content in explicit untrusted-data boundaries.
- Provider error bodies are not reflected back into thrown errors.

## API Routes

The standalone API server handles:

```text
GET  /health
GET  /api/auth/* (Better Auth delegation)
GET  /meetings
POST /meetings
POST /meetings/:meetingId/questions
POST /meetings/:meetingId/summary
POST /search
```

Auth routes and `/health` are public. All other data routes require a valid session.

API request flow:

```text
routes
  |
  v
controllers
  |
  v
services
  |
  v
packages/db and packages/ai
```

Routes own HTTP method dispatch, rate limits, and route-level error handling. Controllers own request validation and orchestration. Services own business logic.

## Local Services

Required services:

```text
PostgreSQL + pgvector
Redis
Ollama endpoint
Hugging Face API
```

Typical local command:

```bash
pnpm dev
```

This runs:

- Next.js web app on `http://localhost:3000`.
- API server on `http://localhost:3001`.
- BullMQ worker in the API package.

## File And Folder Structure

```text
.
├── apps
│   ├── api
│   │   ├── package.json
│   │   ├── src
│   │   │   ├── app.ts
│   │   │   ├── controllers
│   │   │   │   ├── meetings.controller.ts
│   │   │   │   ├── questions.controller.ts
│   │   │   │   └── search.controller.ts
│   │   │   ├── dev.ts
│   │   │   ├── http.ts
│   │   │   ├── middleware
│   │   │   │   └── validate-request.ts
│   │   │   ├── routes
│   │   │   │   ├── meetings.ts
│   │   │   │   └── search.ts
│   │   │   ├── server
│   │   │   │   ├── parsers
│   │   │   │   │   ├── index.ts
│   │   │   │   │   ├── pdf.ts
│   │   │   │   │   └── plain-text.ts
│   │   │   │   ├── queue
│   │   │   │   │   ├── meeting-processing-queue.ts
│   │   │   │   │   ├── meeting-processing-worker.ts
│   │   │   │   │   └── redis.ts
│   │   │   │   ├── rate-limit.ts
│   │   │   │   ├── retrieval
│   │   │   │   │   └── chunk-transcript.ts
│   │   │   │   └── services
│   │   │   │       ├── meeting-intelligence.ts
│   │   │   │       └── meeting-question-service.ts
│   │   │   ├── server.ts
│   │   │   ├── types
│   │   │   │   └── pdf-parse.d.ts
│   │   │   └── worker.ts
│   │   └── tests
│   │       ├── chunk-transcript.test.ts
│   │       ├── http-app.test.ts
│   │       ├── meeting-intelligence-service.test.ts
│   │       ├── meeting-processing-queue.test.ts
│   │       └── meeting-question-service.test.ts
│   │
│   └── web
│       ├── app
│       │   ├── dashboard
│       │   │   └── page.tsx
│       │   ├── error.tsx
│       │   ├── globals.css
│       │   ├── layout.tsx
│       │   ├── meetings
│       │   │   └── [meetingId]
│       │   │       └── page.tsx
│       │   ├── not-found.tsx
│       │   ├── page.module.css
│       │   └── page.tsx
│       ├── package.json
│       ├── public
│       ├── src
│       │   ├── components
│       │   │   ├── global-search-panel.tsx
│       │   │   ├── main-workspace.tsx
│       │   │   ├── meeting-processing-refresh.tsx
│       │   │   ├── meeting-summary-view.tsx
│       │   │   ├── meetings-list.tsx
│       │   │   ├── question-panel.tsx
│       │   │   └── upload-transcript-form.tsx
│       │   ├── lib
│       │   │   └── api-client.ts
│       │   └── types
│       │       └── pdf-parse.d.ts
│       └── tests
│           ├── setup.ts
│           ├── smoke
│           │   └── home-page.test.tsx
│           └── unit
│               ├── api-client.test.ts
│               ├── meeting-ai-prompts.test.ts
│               ├── meeting-upload-validation.test.ts
│               └── provider-env.test.ts
│
├── packages
│   ├── ai
│   │   ├── package.json
│   │   ├── src
│   │   │   ├── answer-meeting-question.ts
│   │   │   ├── embed-documents.ts
│   │   │   ├── embeddings
│   │   │   │   └── huggingface.ts
│   │   │   ├── index.ts
│   │   │   ├── prompts
│   │   │   │   ├── answer-question.ts
│   │   │   │   └── summarize-meeting.ts
│   │   │   ├── provider.ts
│   │   │   ├── providers
│   │   │   │   └── ollama.ts
│   │   │   ├── summarize-meeting.ts
│   │   │   └── summarize-with-ollama.ts
│   │   └── tests
│   │       ├── huggingface-embeddings.test.ts
│   │       ├── ollama-answer.test.ts
│   │       ├── ollama-provider.test.ts
│   │       └── ollama-summary.test.ts
│   │
│   ├── auth
│   │   ├── package.json
│   │   ├── src
│   │   │   ├── index.ts
│   │   │   └── client.ts
│   │   └── tests
│   │       └── auth-config.test.ts
│   │
│   ├── config
│   │   ├── package.json
│   │   ├── src
│   │   │   ├── env.ts
│   │   │   └── index.ts
│   │   └── tests
│   │       └── env-loading.test.ts
│   │
│   ├── db
│   │   ├── drizzle.config.ts
│   │   ├── migrations
│   │   │   ├── 0000_hesitant_mephistopheles.sql
│   │   │   ├── 0001_repair_existing_meeting_schema.sql
│   │   │   ├── 0002_use_huggingface_bge_embeddings.sql
│   │   │   ├── 0003_add_summary_ready_status.sql
│   │   │   └── meta
│   │   ├── package.json
│   │   ├── src
│   │   │   ├── client.ts
│   │   │   ├── index.ts
│   │   │   ├── repositories
│   │   │   │   └── meetings.ts
│   │   │   └── schema.ts
│   │   └── tests
│   │       └── migration-readiness.test.mjs
│   │
│   ├── eslint-config
│   │   ├── base.js
│   │   ├── next.js
│   │   └── react-internal.js
│   │
│   ├── typescript-config
│   │   ├── base.json
│   │   ├── nextjs.json
│   │   └── react-library.json
│   │
│   ├── ui
│   │   ├── package.json
│   │   └── src
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       └── code.tsx
│   │
│   └── validation
│       ├── package.json
│       └── src
│           ├── index.ts
│           ├── meeting-answer.ts
│           ├── meeting-question.ts
│           ├── meeting-summary.ts
│           └── meeting-upload.ts
│
├── docker-compose.yml
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── README.md
├── TECH_STACK.md
├── turbo.json
└── ARCHITECTURE.md
```

## Ownership Boundaries

```text
apps/web
  UI, pages, client-side upload/question/search flows, and auth client integration.

apps/api
  HTTP API, upload parsing, queue orchestration, worker execution, and session validation.

packages/auth
  Better Auth configuration, handler, and shared auth client.

packages/ai
  LLM calls, prompts, transcript summarization, embeddings, RAG answer generation.

packages/db
  Drizzle schema, migrations, repository functions, vector search.

packages/validation
  Shared runtime contracts for uploads, summaries, questions, and answers.

packages/config
  Environment loading and validation.
```

## Key Design Decisions

- API is outside Next.js so backend processing is not coupled to the frontend runtime.
- BullMQ + Redis handles long-running AI/RAG work asynchronously.
- Summary is saved before RAG indexing so the UI can show useful output earlier.
- `summary_ready` allows retries to resume from the saved summary.
- Hugging Face embeddings use 384-dimensional vectors to reduce cost and storage.
- PostgreSQL + pgvector keeps relational meeting data and vector retrieval in one database.
- RAG documents include transcript chunks and generated artifacts, not transcript chunks only.
- The worker uses stable BullMQ job IDs to avoid duplicate processing for the same meeting.
- **Authentication:** Better Auth is used as a shared package to ensure consistent session handling across the web app and the standalone API.
- **AI Abstraction:** The `ai` package uses a provider-agnostic layer supporting Ollama, OpenRouter, Gemini, and OpenAI-compatible embeddings.
