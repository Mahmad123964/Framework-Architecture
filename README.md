# Framework Architecture

![Node](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/tested%20with-Playwright-2EAD33?logo=playwright&logoColor=white)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

**An 11-layer, full-stack SaaS architecture, rebuilt generic and runnable end to end
— every layer independently started, exercised and verified while it was built.**

A reconstruction of a real-world field-service SaaS's engineering architecture:
entity/config system, backend API, offline-first sync engine, frontend data layers,
internal admin tooling, a static marketing site, and a native-shell platform bridge
— all original code, placeholder content, for portfolio purposes.

### At a glance

| | |
|---|---|
| **11 layers** | entity/config system · ORM schema · shared backend infra · offline sync engine · tenant API · admin API + panel · frontend data layers · marketing site · mobile bridge · E2E suite · CI |
| **100% runnable** | every layer has a `README.md` with the exact commands used to run and verify it — not a diagram, an actual working system |
| **Zero real data** | no project names, client names, real URLs, credentials or business logic — every entity/string/account is a placeholder (`task`, `Acme Co`, `example.com`) |

Start with [`CONTRIBUTING.md`](./CONTRIBUTING.md) if you want to see the conventions
a new layer follows, or jump straight into any folder below — each is self-contained.

## Why this exists

This repo demonstrates *how the pieces connect*, not a finished product. Each folder
below is independently runnable and has its own README explaining what it is, how it
works, and how to verify it — because a diagram of boxes and arrows proves nothing
until you can actually run the thing.

## Folder map

```
framework-architecture/
├── packages/            # Shared, framework-agnostic code every app depends on
│   ├── core/             # Entity/config system: validation, permissions, i18n
│   ├── db/                # Drizzle ORM schema + migrations (Postgres-shaped)
│   ├── backend-kit/       # Shared backend infra: repository, error handling, request context
│   └── sync/              # Offline-first sync engine (outbox, cursors, LWW)
├── apps/                 # Independently runnable applications
│   ├── api/               # Tenant-facing REST API (Hono)
│   ├── admin-api/         # Internal staff API — separate authority domain
│   ├── admin/             # Internal staff panel (consumes admin-api)
│   ├── web/               # Frontend data-layers + component-layering demo (SPA)
│   ├── website/           # Static-site generator: marketing site, i18n, one interactive tool
│   └── mobile/            # Platform-detection bridge (web vs. native shell)
├── app/                  # Minimal demo app used only as the E2E suite's target
├── e2e/                  # Playwright E2E test suite (Scenarios pattern)
└── scripts/              # Repo-level dev/test entry points
```

## Dependency flow

```
apps/api, apps/admin-api        → packages/backend-kit → packages/core
apps/web, apps/website, apps/mobile → (no shared runtime package; same patterns, independent code)
packages/db                     → packages/core
packages/sync                   → packages/core
e2e                              → app/ (its target) — a separate, standalone demo
```

`packages/core`'s `taskConfig`/`taskSchema` is the one piece of domain data reused
across `packages/db`, `packages/sync`'s example, and `apps/api` — intentionally: in
the original system, one entity config (e.g. `contactConfig`) is read the same way by
every layer. Everything else here is original, independent code per layer; nothing is
copy-pasted between apps.

## Running things

Each app/package README has its own run instructions. The short version:

```bash
npm install                                          # once, from the repo root

npx tsx packages/sync/examples/two-device-sync.ts     # sync engine demo
node apps/mobile/verify.mjs                            # platform-bridge demo

cd apps/api && npm run dev          # tenant API on :8787
cd apps/admin-api && npm run dev    # admin API on :8788
cd apps/admin && npm run dev        # admin panel on :5174
cd apps/web && npm run dev          # frontend demo on :5173
cd apps/website && npm run dev      # marketing site (builds, then serves) on :4321

npm run test:e2e                    # Playwright suite against app/
```

## What's intentionally not here

Thinner, more peripheral pieces of the original monorepo were left out as lower
portfolio value: a separate auth microservice (already shown conceptually by
`apps/api`'s auth middleware), an MCP server, a handful of one-off satellite apps, and
the cloud infrastructure-as-code stack. Nothing architecturally significant is missing.

## License

[MIT](./LICENSE)
