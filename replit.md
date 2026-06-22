# SentinelOps

Industrial Inspection API — a production-grade Node.js/TypeScript/Express backend for managing industrial inspection workflows.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run typecheck:libs` — build composite libs (run before leaf typechecks when schema changes)
- `pnpm --filter @workspace/db run push` — push DB schema changes to dev Postgres
- `pnpm --filter @workspace/db run generate` — generate SQL migration files (drizzle-kit)
- `pnpm --filter @workspace/api-spec run codegen` — regenerate Zod schemas from OpenAPI spec
- Required env: `DATABASE_URL` — Postgres connection string (provisioned automatically)
- Optional env: `REDIS_URL` — Redis connection string (queue/cache features disabled when absent)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Helmet (security headers) + dotenv
- DB: PostgreSQL + Drizzle ORM (`@workspace/db`)
- Validation: Zod + custom `validate()` middleware factory
- Logging: pino + pino-http
- Queue: BullMQ (Redis-backed, gracefully disabled when `REDIS_URL` absent)
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/api-server/src/config/index.ts` — centralised env/config with `requireEnv()` startup guard
- `artifacts/api-server/src/config/redis.ts` — ioredis client hook (lazy, graceful — for caching)
- `artifacts/api-server/src/middlewares/errorHandler.ts` — `AppError`, `NotFoundError`, `ValidationError` + global handler
- `artifacts/api-server/src/middlewares/notFound.ts` — 404 catch-all
- `artifacts/api-server/src/middlewares/validate.ts` — generic Zod validation factory (body/query/params)
- `artifacts/api-server/src/controllers/` — thin HTTP handlers, delegate to services
- `artifacts/api-server/src/services/` — business logic (Drizzle queries + alert dispatch)
- `artifacts/api-server/src/routes/` — Express routers with `validate()` at each entry point
- `artifacts/api-server/src/queues/inspectionQueue.ts` — BullMQ queue for urgent defect alerts
- `artifacts/api-server/src/workers/inspectionWorker.ts` — BullMQ worker (started on boot if Redis available)
- `artifacts/api-server/src/types/inspection.ts` — Zod schemas + TypeScript types (single source of truth)
- `lib/db/src/schema/inspections.ts` — Drizzle table + pg enums for inspections
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for codegen)
- `Dockerfile` + `.dockerignore` — Docker build at repo root
- `.env.example` — environment variable reference

## Architecture decisions

- **Controller → Service pattern**: Controllers handle HTTP concerns only. Business logic lives in services.
- **Centralised `AppError` class**: All domain errors extend `AppError` with `statusCode`, `code`, `isOperational`. Unhandled errors logged at `error`; operational errors at `warn`.
- **`validate()` middleware**: Generic Zod factory — wraps schemas for `body`, `params`, or `query`. For `query`, uses `Object.assign` instead of direct assignment (Express 5 makes `req.query` read-only).
- **`trust proxy`**: Enabled so `req.ip` reflects real client IP behind the Replit reverse proxy.
- **Helmet**: First middleware — sets secure HTTP headers on every response.
- **Config module with early validation**: `requireEnv()` at startup — refuses to boot with missing required vars.
- **BullMQ / Redis are optional**: All queue and worker code checks for `REDIS_URL` and gracefully no-ops when absent. Critical defect alerts fall back to inline `logger.warn` if queue unavailable.
- **ioredis instances are NOT passed to BullMQ**: BullMQ bundles its own ioredis version. Always pass parsed connection options (`{ host, port, password }`) to BullMQ Queue/Worker — never a pre-built ioredis instance.

## Product — API Endpoints

### Health
| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/health` | Detailed system health (uptime, memory, env, Node version) |
| `GET` | `/api/health/live` | Kubernetes liveness probe |
| `GET` | `/api/health/ready` | Kubernetes readiness probe |
| `GET` | `/api/healthz` | Legacy health check |

### Inspections
| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/inspections` | Create inspection; dispatches BullMQ alert for `high`/`critical` defects |
| `GET` | `/api/inspections` | List all, filterable by `?status`, `?severity`, `?deviceId` |
| `GET` | `/api/inspections/stats` | Aggregated counts + `urgentPending` |
| `GET` | `/api/inspections/:id` | Fetch single by UUID |
| `PATCH` | `/api/inspections/:id/status` | Update status (`pending_review` → `resolved`) |

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm run typecheck:libs` after changing a `lib/*` package before typechecking leaf packages.
- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Do NOT use `console.log` in server code — use `req.log` in route handlers, `logger` everywhere else.
- `req.query` is read-only in Express 5 — use `Object.assign(req.query, data)` in the validate middleware, never direct assignment.
- Do NOT pass an ioredis instance to BullMQ — pass parsed connection options to avoid version conflicts.
