# portfolio-api

REST API behind [justinehezekiel.com](https://justinehezekiel.com) and its admin dashboard.
Manage projects, experience, tech stack, blog posts, and CV without redeploying the site.

> 🚧 Work in progress: milestone M1 (API foundation).

## Stack

- [Hono](https://hono.dev) on Node, deployed to Vercel
- [Drizzle ORM](https://orm.drizzle.team) + [`postgres`](https://github.com/porsager/postgres) on Supabase Postgres
- [Zod](https://zod.dev) for env and input validation
- [Better Auth](https://www.better-auth.com) for admin sessions *(planned)*
- Supabase Storage via S3 presigned uploads *(planned)*

## Getting started

Requires Node 20.12+ and pnpm 10+.

```bash
pnpm install
cp .env.example .env   # fill in the values
pnpm db-migrate
pnpm dev
```

The API runs at `http://localhost:3000/v1`.

### Environment variables

| Name | Used by | Description |
| --- | --- | --- |
| `DATABASE_URL` | app | Supabase **transaction pooler** (port 6543) |
| `DATABASE_MIGRATION_URL` | drizzle-kit | Supabase **session pooler** (port 5432), local only |
| `SITE_ORIGINS` | app | Comma-separated origins allowed by CORS |
| `PORT` | app | Defaults to `3000` |

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the dev server with watch mode |
| `pnpm build` | Compile to `dist/` |
| `pnpm start` | Run the compiled build |
| `pnpm typecheck` | Type-check without emitting |
| `pnpm db-generate` | Generate a SQL migration from schema changes |
| `pnpm db-migrate` | Apply pending migrations |

## Project structure

```txt
src/
├─ app.ts          # global middleware, module mounting, error handler
├─ server.ts       # Node entry
├─ config/env.ts   # Zod-validated environment
├─ db/             # Drizzle client and table schemas
├─ lib/            # cross-cutting helpers (response envelope, ...)
├─ middlewares/    # error handling, auth guards
└─ modules/        # one folder per domain: *.routes.ts → *.service.ts
drizzle/           # generated SQL migrations (committed)
```
