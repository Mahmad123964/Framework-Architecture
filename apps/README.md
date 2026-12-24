# apps/

Independently runnable applications. Each one has its own `package.json`, its own
dev server, and its own README — none of them import from each other directly
(only from `packages/*`).

| App | Port (dev) | Purpose |
|---|---|---|
| [`api/`](./api/README.md) | 8787 | Tenant-facing REST API |
| [`admin-api/`](./admin-api/README.md) | 8788 | Internal staff API — separate authority domain from `api/` |
| [`admin/`](./admin/README.md) | 5174 | Internal staff panel (browser UI for `admin-api/`) |
| [`web/`](./web/README.md) | 5173 | Frontend data-layers + component-layering demo (SPA) |
| [`website/`](./website/README.md) | 4321 | Static-site generator: marketing site |
| [`mobile/`](./mobile/README.md) | — (no server) | Platform-detection bridge for a native shell |

## Why two backends (`api/` and `admin-api/`)

A tenant user and an internal staff member are different identity domains with
different authority rules — mixing them into one API, gated by a single "is admin"
flag, is how an internal tool accidentally gets tenant-data access it shouldn't have.
`api/`'s `requireAuth` and `admin-api/`'s `requireAdmin` + `requireStaffAdmin` are
deliberately separate middleware with no shared code between them, even though they
look structurally similar.

## Why two frontends (`web/` and `admin/`)

Same reasoning on the client side: `web/` is the product a tenant uses, `admin/` is
the tool staff use to manage tenants. `admin/` is intentionally much thinner (no
custom data-layers stack, just `fetch` calls) — an internal tool doesn't need the
same investment as the product surface.
