# SentinelOps

Industrial Inspection API — a production-grade Node.js/TypeScript/Express backend for managing industrial inspection workflows.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Helmet (security headers) + dotenv
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Logging: pino + pino-http
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/api-server/src/config/index.ts` — centralised env/config (source of truth)
- `artifacts/api-server/src/middlewares/errorHandler.ts` — global error handler + `AppError`, `NotFoundError`, `ValidationError`
- `artifacts/api-server/src/middlewares/notFound.ts` — 404 catch-all
- `artifacts/api-server/src/controllers/` — route handlers (thin, delegate to services)
- `artifacts/api-server/src/services/` — business logic
- `artifacts/api-server/src/routes/` — Express routers
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for codegen)
- `lib/db/src/schema/index.ts` — Drizzle DB schema
- `Dockerfile` + `.dockerignore` — Docker build at repo root
- `.env.example` — environment variable reference

## Architecture decisions

- **Controller → Service pattern**: Controllers handle HTTP concerns only (parse input, call service, send response). Business logic lives in services — keeps routes thin and testable.
- **Centralised `AppError` class**: All domain errors extend `AppError` with `statusCode`, `code`, and `isOperational`. Unhandled errors are logged at `error` level; operational errors at `warn`.
- **`trust proxy`**: Enabled on the Express app so `req.ip` reflects the real client IP behind the Replit reverse proxy.
- **Helmet**: Applied globally as the first middleware to set secure HTTP headers on every response.
- **Config module with early validation**: `src/config/index.ts` calls `requireEnv()` at startup — the server refuses to boot with missing required vars rather than silently running broken.

## Product

SentinelOps provides a RESTful API for industrial inspection management. Current capabilities:

- `GET /api/health` — detailed system health (status, uptime, memory, Node version, environment)
- `GET /api/health/live` — Kubernetes liveness probe
- `GET /api/health/ready` — Kubernetes readiness probe
- `GET /api/healthz` — legacy health check (kept for backwards compatibility)
- Structured error responses on all routes (`{ success: false, error: { code, message, statusCode, timestamp, path } }`)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml` before typechecking leaf packages.
- Do NOT use `console.log` in server code — use `req.log` in route handlers and the `logger` singleton everywhere else.
- The `config` module calls `requireEnv("PORT")` — PORT must always be set (the workflow provides it automatically).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
