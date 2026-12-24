# @framework/api

The tenant-facing REST API. A Hono server exposing CRUD for the `task` entity, with
full validation, authentication, and permission enforcement — built to show the
route → controller → service → repository layering, not to be a complete product API.

## How it works

```
src/
├── app.ts                 # Composition root: middleware chain + mounted routes
├── server.ts               # Node bootstrap (reads PORT, starts the HTTP listener)
├── middleware/
│   └── auth.ts              # requireAuth — resolves a bearer token to an Actor (tenant user)
├── routes/
│   └── task.routes.ts       # URL → controller method wiring, nothing else
├── controllers/
│   └── task.controller.ts   # HTTP concerns only: parse request, call service, shape response
└── services/
    └── task.service.ts      # Business logic: validation + permission checks, via @framework/core
```

Each layer only talks to the one below it: a route never touches a service's
internals, a controller never touches the repository, a service never touches `Context`
(Hono's request object). This is what makes the service testable without an HTTP
server in front of it, and the controller swappable (e.g. to a different web
framework) without touching business logic.

### Where validation and permissions actually happen

`TaskService` is the only place that calls `taskConfig.validation.parse(input)` and
`canEditRecord(...)` / `canReadRecord(...)` from `@framework/core`. A controller just
calls `this.service.create(actor, body)` and lets whatever the service throws
(`ZodError`, `HttpError`) propagate to `errorHandler` (from `@framework/backend-kit`).

## Running it

```bash
cd apps/api
npm run dev          # http://localhost:8787, restarts on file change
```

Auth here is a demo-only stand-in (`Bearer <userId>:<teamId>:<role>` — never a real
token scheme) so the API can be exercised with plain curl. A production build swaps
`middleware/auth.ts`'s body for real JWT/session verification without changing any
route or service.

## Verifying it works

```bash
curl -i http://localhost:8787/tasks
# → 401, no Authorization header

TOKEN="Bearer u1:t1:member"

curl -X POST http://localhost:8787/tasks -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" -d '{"title":"Ship the API layer"}'
# → 201, the created task

curl http://localhost:8787/tasks -H "Authorization: $TOKEN"
# → 200, the list (scoped to this actor's team — see rowVisibilityRule in task.config.ts)

curl -X POST http://localhost:8787/tasks -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" -d '{"title":""}'
# → 400, Zod validation error with field detail

# Mark a task done, then try to edit its title — 409, record-state lock in effect
curl -X PATCH http://localhost:8787/tasks/<id> -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" -d '{"status":"done"}'
curl -X PATCH http://localhost:8787/tasks/<id> -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" -d '{"title":"edit after done"}'

# A different team can't read it — 403
curl http://localhost:8787/tasks/<id> -H "Authorization: Bearer other:t2:member"
```

All five cases above (401 unauthenticated, 201 create, 400 validation, 409 state
lock, 403 cross-team) were run against a live instance while this app was built.
