# packages/

Shared, framework-agnostic code. Nothing here knows about HTTP routes, DOM elements, or
a specific app — that's the `apps/*` layer's job. Each package is published under the
`@framework/*` npm scope and consumed via npm workspaces (see the root `package.json`'s
`"workspaces"` field).

| Package | Purpose |
|---|---|
| [`core/`](./core/README.md) | The entity/config system: one declarative object per entity drives validation, permissions and labels everywhere else. |
| [`db/`](./db/README.md) | Drizzle ORM table schema + SQL migrations — the backend's storage contract. |
| [`backend-kit/`](./backend-kit/README.md) | Small shared backend infrastructure: in-memory repository, error handling, request-id middleware. |
| [`sync/`](./sync/README.md) | The offline-first sync engine: outbox, version-based cursors, server-authoritative conflict resolution. |

## Why split this way

`core` has no knowledge of HTTP, SQL, or the DOM — it's imported by backends, the sync
engine, and (conceptually) a frontend. `db` and `backend-kit` are backend-only.
`sync` is transport-agnostic (no HTTP, no WebSocket) so its logic can be unit-tested
without a server. This mirrors the original system's `@shared/core` /
`@shared/backend` / `@shared/main-db` split (see the root README's dependency-flow
diagram) — the rule is: if two apps need the same logic, it belongs in a package, not
copy-pasted into both.
