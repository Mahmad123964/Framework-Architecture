# @framework/backend-kit

Small, shared backend infrastructure. Both `apps/api` and `apps/admin-api` depend on
this instead of each rolling its own repository/error-handling/request-id code — two
backends that both need the same plumbing is exactly when it belongs in a package.

## How it works

```
src/
├── repository.ts        # Repository<T> interface + createInMemoryRepository() — the storage-abstraction layer
├── httpError.ts          # HttpError — a status-carrying error a service can throw and a route can catch
├── errorHandler.ts        # Hono error handler: turns HttpError / ZodError into the right HTTP response
└── requestContext.ts      # Middleware that stamps every request with an id (for logs + the x-request-id header)
```

### `Repository<T>` — the storage-abstraction layer

```ts
export type Repository<T> = {
  get(id: string): Promise<T | undefined>
  list(filter?: Partial<T>): Promise<T[]>
  insert(row: T): Promise<T>
  update(id: string, patch: Partial<T>): Promise<T | undefined>
  softDelete(id: string): Promise<boolean>
}
```

A service (e.g. `apps/api`'s `TaskService`) only ever calls these five methods — never
a storage engine directly. `createInMemoryRepository()` is the implementation this
demo uses everywhere (a `Map` under the hood); a production build would swap in one
backed by `@framework/db` + a real Postgres connection, changing nothing in any
service. This is the backend's equivalent of `apps/web`'s adapter layer
(`apps/web/src/data/adapter.js`) and `apps/mobile`'s `storage-adapter.js` — the same
"swap the implementation, keep the interface" idea shows up at every storage boundary
in this repo.

### Why errors are centralized

A service throws `new HttpError(404, 'Task not found')` or lets a Zod `.parse()`
throw; it never touches an HTTP status code or response shape itself. `errorHandler`
(wired via `app.onError(...)` in each backend's `app.ts`) is the one place that turns
either into a response — add a new error kind there once, and every route benefits.

## Verifying it works

Not unit-tested directly; verified through the two backends that depend on it. See
[`apps/api`](../../apps/api/README.md) and [`apps/admin-api`](../../apps/admin-api/README.md)
for runnable curl examples that exercise `HttpError` → 404/409, `ZodError` → 400, and
`requestContext`'s `x-request-id` header.
