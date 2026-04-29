# Better Auth Package Implementation Plan

**Goal:** Add real Better Auth email/password authentication through a shared monorepo auth package used by both the standalone API and Next.js web app.

**Architecture:** Create `packages/auth` as the single Better Auth configuration. Add Better Auth core tables to `packages/db`, route auth requests through both `apps/api` and `apps/web`, wire the existing sign-in/sign-up screens to the Better Auth client, and protect authenticated app routes server-side.

**Tech Stack:** Better Auth, Better Auth Drizzle adapter, Next.js App Router, Drizzle ORM, PostgreSQL, Vitest, TypeScript.

---

### Task 1: Auth Schema and Package

**Files:**
- Create: `packages/auth/package.json`
- Create: `packages/auth/tsconfig.json`
- Create: `packages/auth/src/index.ts`
- Modify: `packages/db/src/schema.ts`
- Modify: `packages/db/src/index.ts`
- Create: `packages/db/migrations/0004_add_better_auth_tables.sql`
- Modify: `.env.example`
- Modify: `turbo.json`

**Steps:**
1. Write a package-level test that imports `auth` and asserts email/password auth is configured and exposes `auth.handler`.
2. Run it and confirm it fails because `@meeting-intelligence/auth` does not exist.
3. Add Better Auth dependencies and shared auth config using the Drizzle adapter with provider `pg`.
4. Add Better Auth `user`, `session`, `account`, and `verification` tables to Drizzle schema and SQL migration.
5. Add env parsing for `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and trusted origins.
6. Run auth/db/config type checks.

### Task 2: API Auth Routing and Session Enforcement

**Files:**
- Modify: `apps/api/src/app.ts`
- Modify: `apps/api/src/http.ts`
- Modify: `apps/api/package.json`
- Test: `apps/api/tests/http-app.test.ts`

**Steps:**
1. Write tests for `GET /api/auth/ok` delegation and `GET /meetings` requiring a valid session.
2. Run API tests and confirm they fail.
3. Route `/api/auth/*` to `auth.handler`.
4. Add session extraction helper using `auth.api.getSession({ headers })`.
5. Require a session on application data routes while leaving `/health` and `/api/auth/*` public.
6. Run API tests.

### Task 3: Web Auth Route, Client, and Screens

**Files:**
- Create: `apps/web/app/api/auth/[...all]/route.ts`
- Create: `apps/web/src/lib/auth-client.ts`
- Modify: `apps/web/app/(auth)/sign-in/page.tsx`
- Modify: `apps/web/app/(auth)/sign-up/page.tsx`
- Modify: `apps/web/app/(app)/layout.tsx`
- Modify: `apps/web/package.json`
- Test: `apps/web/tests/unit/auth-client.test.ts`

**Steps:**
1. Write tests for auth client base URL configuration and protected layout redirect behavior if practical.
2. Run focused web tests and confirm failures.
3. Add Next.js Better Auth catch-all route.
4. Wire sign-in and sign-up forms to `authClient.signIn.email` and `authClient.signUp.email`.
5. Validate session in the app layout using `auth.api.getSession` and redirect unauthenticated users to `/sign-in`.
6. Run focused web tests and web build.

### Task 4: Verification

**Commands:**
- `pnpm --filter @meeting-intelligence/auth check-types`
- `pnpm --filter @meeting-intelligence/api test`
- `pnpm --filter @meeting-intelligence/api check-types`
- `pnpm --dir apps/web exec vitest run tests/unit/meeting-ai-prompts.test.ts`
- `pnpm build`

**Known Existing Gaps:**
- Full `web` check-types currently fails on pre-existing test alias imports unrelated to auth.
- Full `web` lint currently has pre-existing warnings unrelated to auth.
