# API DB AI Completion Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Finish the meeting intelligence platform by making the database migration usable, moving API endpoints out of Next.js, and keeping the AI summarization/retrieval flow operational.

**Architecture:** PostgreSQL with pgvector remains the persistence layer through `packages/db`. A standalone `apps/api` Node app owns upload, search, question-answering, and regeneration HTTP endpoints while `apps/web` calls it from client components.

**Tech Stack:** `pnpm`, `turbo`, `typescript`, `vitest`, `drizzle-orm`, `postgres`, `pgvector`, `next`, `react`, `ai`, `@ai-sdk/openai`

---

### Task 1: Repair DB Readiness

**Files:**
- Modify: `packages/db/src/schema.ts`
- Modify: `packages/db/migrations/0000_hesitant_mephistopheles.sql`
- Modify: `packages/db/migrations/meta/0000_snapshot.json`
- Modify: `docker-compose.yml`

**Steps:**
1. Add tests that assert the initial migration enables pgvector and does not require `user_id`.
2. Run the DB test and verify it fails.
3. Update schema and migration SQL so inserts match repository code and vector search is ready.
4. Run the DB test and typecheck the package.

### Task 2: Add Standalone API App

**Files:**
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/vitest.config.ts`
- Create: `apps/api/src/app.ts`
- Create: `apps/api/src/server.ts`
- Create: `apps/api/src/routes/*.ts`
- Move server services/parsers/retrieval/rate-limit from `apps/web/src/server` into `apps/api/src`
- Delete: `apps/web/app/api/**`

**Steps:**
1. Add API tests for `/health`, `/meetings`, `/search`, meeting questions, and summary regeneration.
2. Run the API tests and verify they fail because the app is missing.
3. Implement a Fetch `Request`/`Response` router and route handlers in `apps/api`.
4. Run API tests until green.

### Task 3: Point Web UI at API App

**Files:**
- Create: `apps/web/src/lib/api-client.ts`
- Modify: `apps/web/src/components/upload-transcript-form.tsx`
- Modify: `apps/web/src/components/global-search-panel.tsx`
- Modify: `apps/web/src/components/question-panel.tsx`
- Modify: `.env.example`

**Steps:**
1. Add/adjust component tests around API URL usage if needed.
2. Update client fetch calls to use `NEXT_PUBLIC_API_BASE_URL`.
3. Remove web API tests for deleted Next handlers.
4. Run web tests and typecheck.

### Task 4: Verify AI Flow

**Files:**
- Modify: `apps/api/src/server/services/meeting-intelligence.ts`
- Modify: `apps/api/src/server/services/meeting-question-service.ts`

**Steps:**
1. Add tests that embedding counts must match stored documents and empty retrieval returns a grounded `not_found` response without fabricating context.
2. Run tests and verify failures.
3. Add guards in service code.
4. Run full `pnpm test` and `pnpm check-types`.
