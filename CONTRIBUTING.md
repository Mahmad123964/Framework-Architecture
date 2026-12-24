# Contributing: adding a new layer

This repo is a set of independently runnable demonstrations of one architecture.
Adding a new layer (a new `apps/*` or `packages/*`) should look like the existing
ones, not invent its own conventions. This doc is the checklist for doing that.

"Layer" here means either:
- a new **app** (`apps/<name>`) — something you run, with its own server/page/CLI
- a new **package** (`packages/<name>`) — shared code at least one app depends on

## 1. Decide: app or package?

Ask: does more than one app need this logic, or will it ever? If yes, it's a
package. If it's specific to one app's job (an HTTP route, a page, a build script),
it's app code. Don't pre-emptively create a package for code only one app uses —
`packages/backend-kit` was extracted *from* `apps/api` only once `apps/admin-api`
also needed the same `Repository`/error-handling code, not before.

## 2. Scaffold the folder

Every package/app gets its own `package.json`, scoped as `@framework/<name>`:

```json
{
  "name": "@framework/<name>",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",            // packages only — the entry point other code imports
  "scripts": { "dev": "...", "start": "..." },  // apps only
  "dependencies": {
    "@framework/core": "*"              // reference workspace packages with "*", never a version range
  }
}
```

It's picked up automatically — the root `package.json`'s `"workspaces"` field is
`["packages/*", "apps/*"]`. Run `npm install` from the repo root after adding it.

## 3. Follow the layering convention for your kind of app

Don't invent a new shape. If you're building a backend, mirror `apps/api`:

```
src/
├── app.ts            # composition root: middleware chain, service wiring, mounted routes
├── server.ts           # Node bootstrap only — reads PORT, calls serve()
├── middleware/          # auth, request context, anything cross-cutting
├── routes/              # URL → controller method, nothing else
├── controllers/          # HTTP concerns only: parse request, call service, shape response
└── services/             # business logic: validation + permissions, via @framework/core
```

A route never touches a service's internals. A controller never touches a
repository. A service never touches `Context` (or whatever your HTTP library's
request object is called). If you catch yourself validating input or checking a
permission inside a controller, that logic belongs in the service instead.

If you're building a frontend, mirror `apps/web`'s data-layers split (Adapter →
Collection → Store → Reactive) rather than mixing storage, business rules and
rendering into one file — or, if it's a thin internal tool like `apps/admin`, it's
fine to skip that stack entirely. Match the investment to what the app actually is;
don't add layers a tool doesn't need just to look consistent.

## 4. Reuse `@framework/core`'s entity pattern for new domain data

If your layer introduces a new kind of record, give it an `EntityConfig` (see
`packages/core/src/entities/task/` for the shape: a `*.schema.ts` with the Zod shape,
a `*.config.ts` with the label/permissions/validation). Every layer that needs to
validate, authorize, or label that record reads the same config — don't re-state a
validation rule or a permission check in more than one place.

If the new record is genuinely internal to one app (like `apps/admin-api`'s
`WorkspaceAccount`/`FeatureFlag`/`AdminAuditEntry`), it's fine to keep its type local
to that app instead of adding it to `@framework/core` — not everything is a tenant
entity.

## 5. Reuse shared infrastructure; don't duplicate it

Before writing a repository, an error handler, or a request-id middleware, check
`packages/backend-kit` — a second backend needing the same plumbing as `apps/api`
is exactly the signal that it belongs in a shared package, and it probably already
does. Same for storage adapters: match the `get`/`find`/`save`/`update`/`remove`
shape already used by `packages/backend-kit`'s `Repository<T>`, `apps/web`'s
`adapter.js`, and `apps/mobile`'s `storage-adapter.js`, so swapping an
implementation later is a one-line change everywhere, not a rewrite.

## 6. Verify it for real, not just that it compiles

Every existing layer was proven working by actually running it before being
considered done:
- a backend: curl every status code its permission rules can produce (success,
  validation failure, unauthorized, forbidden, conflict) — see `apps/api/README.md`
  or `apps/admin-api/README.md` for the exact commands run
- a frontend: drive it with Playwright (headless is fine) through its main flows,
  checking for console errors along the way — see `apps/web/README.md`
- a pure-logic package: a runnable script or example exercising its real behavior,
  not just a type-check — see `packages/sync/examples/two-device-sync.ts`

Delete throwaway verification scripts once you've confirmed the behavior and copied
the relevant commands/output into the README (see step 7) — keep only the ones meant
to be read and re-run later, like `packages/sync/examples/` or `apps/mobile/verify.mjs`.

## 7. Write its README

Every folder from step 2 gets a `README.md` (see any existing one as a template —
`packages/sync/README.md` and `apps/admin-api/README.md` are good length references).
Cover, in this order:
1. One paragraph: what this layer is and what it's standing in for.
2. A file tree with a one-line purpose per file/folder.
3. The "why" behind any non-obvious design choice (why this layering, why this
   pattern) — the part a reader can't get from the code alone.
4. How to run it.
5. How it was verified — real commands and real output, not hypothetical ones.

Then add one line for it to the nearest index README (`apps/README.md`'s table, or
`packages/README.md`'s table) and to the folder-map in the root `README.md`.

## 8. Wire it into CI

Add a step to `.github/workflows/ci.yml` that actually exercises the layer (start
it, curl its health check, run its example script) — matching the pattern already
there for `apps/api`/`apps/admin-api`. A layer with no CI step is a layer that can
silently break without anyone noticing.

## 9. Keep placeholders generic

No real project names, client names, URLs, credentials, or business logic — ever.
Use the existing placeholders' style: a generic entity name (`task`, `item`), a
fake company (`Acme Co`), `example.com`, demo-only auth schemes clearly commented
as such. If you're tempted to copy a real detail in "just for realism," use a
fictional stand-in instead.
