# app/

A minimal vanilla-JS "Item" CRUD app. Not part of the architecture itself — it exists
solely as something real for `../e2e`'s Playwright suite to drive. If you're here
looking for the frontend architecture demo, that's [`../apps/web`](../apps/web/README.md)
instead; this folder predates it and intentionally stayed simple (no data-layers
split, no component layering) since its only job is to have stable `data-testid`
attributes for the test suite to target.

## How it works

```
index.html     # List view + form view + delete-confirm dialog, toggled via [hidden]
app.js          # All CRUD logic: localStorage-backed, no framework
style.css
```

`app.js` sets `window.__appBooted = true` once it's rendered its first view — that's
the signal `e2e/helpers/app-ready.helper.ts` waits on instead of Playwright's
`networkidle` (which can hang behind long-lived connections in a real app; this one
doesn't have any, but the test suite is written the same way it would be for one that
did).

## Running it

```bash
node ../scripts/serve-app.js      # serves this folder on PORT (default 4173)
```

Normally you won't run this directly — `npm run test:e2e` starts it automatically as
Playwright's `webServer` (see `playwright.config.ts` at the repo root).

## Verifying it works

See [`../e2e/README.md`](../e2e/README.md) — its spec suite *is* this app's test
coverage.
