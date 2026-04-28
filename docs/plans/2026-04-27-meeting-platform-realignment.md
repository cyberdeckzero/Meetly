# Meeting Platform Realignment Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the current codebase into a production-grade single Next.js app that uploads TXT/PDF meeting transcripts, generates summaries and action items, stores meetings in PostgreSQL, and supports semantic search across stored meetings without any authentication layer.

**Architecture:** Keep one deployable Next.js app with internal API routes, and preserve shared packages for config, validation, database, and AI orchestration. Remove auth/session coupling from the data model and route flow, add explicit cross-meeting retrieval services, and keep prompt-guarded structured AI outputs backed by pgvector search.

**Tech Stack:** `next@16`, `react@19`, `typescript`, `pnpm`, `turbo`, `drizzle-orm`, `postgres`, `pgvector`, `zod`, `ai`, `@ai-sdk/openai`, `pdf-parse`, `vitest`, `@testing-library/react`

---

### Task 1: Remove auth-first assumptions from config and data model

**Files:**
- Modify: `packages/config/src/env.ts`
- Modify: `packages/db/src/schema.ts`
- Modify: `packages/db/src/repositories/meetings.ts`
- Modify: `apps/web/src/server/services/meeting-intelligence.ts`
- Test: `apps/web/tests/unit/meeting-intelligence-service.test.ts`

**Step 1: Write the failing test**

```ts
test("creates a meeting without requiring a user scope", async () => {
  // service call should not require userId
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter web exec vitest run tests/unit/meeting-intelligence-service.test.ts`
Expected: FAIL because service/repository signatures still require `userId`.

**Step 3: Write minimal implementation**

```ts
type ProcessMeetingUploadInput = { file: File };
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter web exec vitest run tests/unit/meeting-intelligence-service.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "refactor: remove auth coupling from meeting pipeline"
```

### Task 2: Add cross-meeting retrieval and global search services

**Files:**
- Modify: `packages/db/src/repositories/meetings.ts`
- Modify: `packages/validation/src/meeting-question.ts`
- Modify: `packages/validation/src/meeting-answer.ts`
- Modify: `apps/web/src/server/services/meeting-question-service.ts`
- Create: `apps/web/app/api/search/route.ts`
- Test: `apps/web/tests/unit/meeting-question-service.test.ts`

**Step 1: Write the failing test**

```ts
test("supports semantic search across all stored meetings", async () => {
  // search service should retrieve from more than one meeting
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter web exec vitest run tests/unit/meeting-question-service.test.ts`
Expected: FAIL because retrieval is currently scoped to a single meeting only.

**Step 3: Write minimal implementation**

```ts
export async function searchAcrossMeetings(question: string) {
  // embed query, retrieve documents across meetings, answer with citations
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter web exec vitest run tests/unit/meeting-question-service.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: add cross-meeting semantic search"
```

### Task 3: Rework Next API routes into a single-app product API surface

**Files:**
- Modify: `apps/web/app/api/meetings/route.ts`
- Create: `apps/web/app/api/meetings/[meetingId]/route.ts`
- Modify: `apps/web/app/api/meetings/[meetingId]/questions/route.ts`
- Modify: `apps/web/app/api/meetings/[meetingId]/summary/route.ts`
- Create: `apps/web/app/api/search/route.ts`
- Test: `apps/web/tests/api/meetings-route.test.ts`
- Test: `apps/web/tests/api/search-route.test.ts`

**Step 1: Write the failing test**

```ts
test("returns meetings without authentication", async () => {
  // GET /api/meetings should list stored meetings
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter web exec vitest run tests/api/meetings-route.test.ts tests/api/search-route.test.ts`
Expected: FAIL because routes still depend on session state or are missing.

**Step 3: Write minimal implementation**

```ts
export async function GET() {
  return NextResponse.json({ meetings: await listMeetings() });
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter web exec vitest run tests/api/meetings-route.test.ts tests/api/search-route.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: align api routes with single-app meeting workflow"
```

### Task 4: Rebuild the UI around the main meeting workflow

**Files:**
- Modify: `apps/web/app/page.tsx`
- Modify: `apps/web/app/dashboard/page.tsx`
- Modify: `apps/web/app/meetings/[meetingId]/page.tsx`
- Delete: `apps/web/app/sign-in/page.tsx`
- Delete: `apps/web/app/sign-up/page.tsx`
- Delete: `apps/web/src/components/auth-form.tsx`
- Delete: `apps/web/src/components/sign-out-button.tsx`
- Modify: `apps/web/src/components/upload-transcript-form.tsx`
- Modify: `apps/web/src/components/meetings-list.tsx`
- Modify: `apps/web/src/components/question-panel.tsx`
- Create: `apps/web/src/components/global-search-panel.tsx`
- Test: `apps/web/tests/smoke/home-page.test.tsx`
- Test: `apps/web/tests/smoke/dashboard-page.test.tsx`

**Step 1: Write the failing test**

```tsx
test("shows upload and cross-meeting search on the main screen", () => {
  // landing page should focus on the product flow, not auth
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter web exec vitest run tests/smoke/home-page.test.tsx tests/smoke/dashboard-page.test.tsx`
Expected: FAIL because the UI still routes through auth-oriented entry points.

**Step 3: Write minimal implementation**

```tsx
export default function HomePage() {
  return <main><UploadTranscriptForm /><GlobalSearchPanel /></main>;
}
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter web exec vitest run tests/smoke/home-page.test.tsx tests/smoke/dashboard-page.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "feat: rebuild ui around upload summary and search workflow"
```

### Task 5: Final hardening, docs, and delivery alignment

**Files:**
- Modify: `README.md`
- Modify: `.env.example`
- Modify: `docs/architecture.md`
- Modify: `apps/web/app/error.tsx`
- Test: `apps/web/tests/unit/provider-env.test.ts`

**Step 1: Write the failing test**

```ts
test("does not require auth environment variables", () => {
  // env contract should match no-auth app
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter web exec vitest run tests/unit/provider-env.test.ts`
Expected: FAIL because auth variables are still part of the required env surface.

**Step 3: Write minimal implementation**

```ts
const envSchema = z.object({
  DATABASE_URL: z.url(),
  OPENAI_API_KEY: z.string().min(1),
});
```

**Step 4: Run test to verify it passes**

Run: `pnpm --filter web exec vitest run tests/unit/provider-env.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add .
git commit -m "docs: align delivery artifacts with no-auth production app"
```
