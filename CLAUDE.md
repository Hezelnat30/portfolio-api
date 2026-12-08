# portfolio-api

Backend for Portfolio CMS: the REST API behind justinehezekiel.com (public site) and
justinehezekiel.com/admin (dashboard). Deployed at `api.justinehezekiel.com/v1`.

Source of truth for scope, data model, and API contract: the Notion PRD
"Portfolio CMS — PRD & API Contract"
(https://app.notion.com/p/42e92b1f0f37813aa25ae2127c0716ad). Read it before adding
endpoints or tables. If code and PRD disagree, flag it; don't silently pick one.

## Context

- Polyrepo. Sibling repos live next to this one in `D:\portfolio-2026\`
  (a plain folder, not a repo):
  - `portfolio-web`: public site (TanStack Start), consumes the public endpoints.
  - `portfolio-admin`: dashboard (React + TanStack Router SPA, basepath `/admin`), not created yet.
- No shared package. Response types are duplicated in each frontend for v1;
  OpenAPI-generated types are planned for phase 2.
- Work order: M1 API foundation → M2 public API + integrate into `portfolio-web`
  → M3 admin CRUD (tested via HTTP client) → M4 dashboard.

## Stack

- Hono on Node (`@hono/node-server` locally), deployed to Vercel.
- Zod for env and input validation.
- Drizzle ORM + `postgres` driver against Supabase Postgres
  (transaction pooler, port 6543, `prepare: false`). Do not use `supabase-js` for queries.
- Better Auth: email/password, DB sessions, signup disabled, `basePath: "/v1/auth"`.
- Supabase Storage via the S3 protocol (presigned uploads).
- Vitest for integration tests against local Postgres in Docker.
- pnpm 10+, Node 20+.

## Architecture

Modular by domain (feature folders) with thin layers inside each module.
Not full tactical DDD: no entities/use-case/repository layers. Functional only:
no classes of our own (library classes like `new Hono()` or `HTTPException` are fine),
no DI container; dependencies are plain imports.

```txt
src/
├─ app.ts                     # assemble app: global middleware, mount modules, error handler
├─ server.ts                  # Node entry: serve(app)
├─ config/
│  └─ env.ts                  # Zod-validated env; the only place that reads process.env
├─ constants/
│  └─ index.ts                # fixed values: cache headers, upload folders, allowed MIME types
├─ db/
│  ├─ client.ts               # Drizzle client
│  └─ schema/                 # table definitions ("models"); one file per domain + index.ts
├─ lib/                       # cross-cutting technical helpers
│  ├─ auth.ts                 # createAuth() (Better Auth)
│  ├─ storage.ts              # presign, delete, public URL
│  └─ response.ts             # ok() / fail() envelope helpers
├─ middlewares/
│  ├─ require-session.ts      # session required for /admin
│  ├─ cron-auth.ts            # CRON_SECRET check
│  └─ error-handler.ts        # Zod, HTTPException, Postgres errors → envelope
├─ types/
│  └─ app.ts                  # Hono context types (e.g. session user in Variables)
└─ modules/
   ├─ projects/
   │  ├─ projects.routes.ts   # route + handler (the "controller"), kept thin
   │  ├─ projects.service.ts  # business rules + Drizzle queries
   │  └─ projects.schema.ts   # Zod input schemas + inferred types
   ├─ experiences/
   ├─ techs/
   ├─ posts/
   ├─ profile/
   ├─ uploads/
   └─ internal/               # health check for cron
```

Layer rules:

- Request flow: middlewares → `*.routes.ts` → `*.service.ts` → `db` / `lib`. Never the reverse.
- Routes never query the DB. They validate input, call a service, and return a response.
- Services know nothing about HTTP: no Hono context, no status codes. They take
  validated data and return data or throw typed errors.
- Write handlers inline in the route definition (per Hono best practices), not in
  separate controller files, to keep param/validator type inference.
- Modules don't import each other's services unless needed, and never circularly.
- No repository layer; services use Drizzle directly. Split one out only when a
  module's queries become complex.

The Vercel entry file is not decided yet: Vercel auto-detects Hono entry files by
name, and `server.ts` calls `serve()`, which must not run there. Verify against
Vercel docs at deploy time.

## Conventions

- All routes under `/v1`. Public: `/v1/*`, admin: `/v1/admin/*` (session required),
  cron: `/v1/internal/health` (guarded by `CRON_SECRET`, `no-store`).
- JSON fields are `snake_case`, matching DB columns.
- Every custom response uses the envelope `{ success, data, message }` and nothing else.
  Validation errors put the first violation in `message`. Never leak stack traces.
- Better Auth routes (`/v1/auth/*`) keep Better Auth's own response format.
- Public GET: `Cache-Control: public, s-maxage=300, stale-while-revalidate=86400`.
  Admin and internal: `no-store`.
- Files are stored as storage keys in the DB, never as URLs.
- File names: kebab-case; module files are prefixed with the module name (`posts.service.ts`).
- ESM: relative imports use the real .ts extension; tsc rewrites them to .js (rewriteRelativeImportExtensions).

## Code standards

- TypeScript strict. No `any`; use `unknown` and narrow. Justify any type assertion.
- Types flow from sources of truth: `z.infer` for inputs, Drizzle's
  `$inferSelect`/`$inferInsert` for rows. Don't hand-write duplicate types.
- Validate every input with Zod at the route boundary.
- Follow industry best practice, but don't add infra the PRD excludes for v1
  (Redis, queues, global rate limiter, API keys).

## Working with Justine

- Justine is learning Hono, Drizzle, and Better Auth while building this.
- Go step by step: one concept per step, each step ending in something runnable and verifiable.
- Explain new concepts simply first (request flow, analogy), then the code,
  then why this approach and which alternatives were rejected.
- Justine writes the code. Give guidance and snippets in chat; edit files only when
  explicitly asked, and change nothing beyond the request.
- Communicate in casual Indonesian.
- Never claim something was tested or run unless it actually was.

## Progress

Update this section at the end of each work session.

- [x] Scaffold Hono, tsconfig strict, env validation (Zod), response envelope
      (`success`/`failure` in `lib/response.ts`), error/notFound handler, `GET /v1`
- [x] Supabase project (Singapore, Data API disabled). Env: `DATABASE_URL` (transaction
      pooler 6543, validated in `env.ts`) and `DATABASE_MIGRATION_URL` (session pooler 5432,
      read only by `drizzle.config.ts` via `process.loadEnvFile()`, not set on Vercel)
- [x] Drizzle: `db/client.ts` (`prepare: false`, `schema` passed), `db/schema/projects.ts`
      + `index.ts` barrel (`export *`), migration `0000` generated, reviewed, and applied
- [x] Switched to real `.ts` extensions for relative imports (`rewriteRelativeImportExtensions`)
- [x] `projects` schema diverges from the original PRD; PRD updated to match: no `summary`,
      `repo_url`, `live_url`, `is_published` (every project is public; hide = delete);
      `description` is plain text; `type` = project domain (education, booking, community);
      index on `sort_order` only. DB stores `banner_key`; responses expose `banner_url`
- [x] `GET /v1/internal/health` via `modules/internal` (routes → service,
      `select id from projects limit 1`, `no-store`); temporary `/v1/db-ping` removed.
      Not guarded by `CRON_SECRET` yet
- [x] Global middleware in `app.ts`: `requestId`, `cors` (`SITE_ORIGINS` list,
      `credentials: true`), `logger`, `secureHeaders`, `bodyLimit` 100 KB (413 in envelope).
      `GET /v1` returns `{ status: "ok" }` with `no-store`
- [ ] Next, Better Auth (check the official Hono + Drizzle adapter docs first):
  - 3.1 install, env `BETTER_AUTH_SECRET` + `BETTER_AUTH_URL`, `lib/auth.ts` (`createAuth`)
  - 3.2 generate auth tables (user, session, account, verification, rateLimit) → migration
    `0001` → review SQL → migrate
  - 3.3 mount handler at `/v1/auth/*`; `trustedOrigins` = `SITE_ORIGINS`
  - 3.4 `scripts/seed-admin.ts`; sign in via curl and get a cookie
  - 3.5 `middlewares/require-session.ts` + `types/app.ts`; `/v1/admin/*` → 401 without a session
- [ ] After that: cron + `CRON_SECRET` guard on health, deploy to Vercel (function region
      `sin1`, custom domain `api.justinehezekiel.com`), test cookie + presigned upload (end of M1)
- [ ] Open question: is the banner text part of the image or rendered by the frontend
      (might need extra `projects` columns)

## Commands

- `pnpm dev`: run locally with tsx watch (Justine runs it, not the agent).
- `pnpm build`: compile with tsc.
- `npx hono routes src/app.ts`: list registered routes without starting a server.

See also `AGENTS.md` (from the Hono template).
