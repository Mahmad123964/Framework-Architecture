# scripts/

Repo-level entry points for the `e2e/` suite specifically (each other app under
`apps/` has its own `dev`/`build` scripts in its own `package.json` instead).

| File | Purpose |
|---|---|
| `test-runner.js` | Thin wrapper around `playwright test`, forwarding any CLI args. The one place to add a new test mode (e.g. pointing `BASE_URL` at a staging deploy) without editing every call site. |
| `serve-app.js` | Minimal static file server for `../app` (the E2E suite's target). Used automatically by Playwright's `webServer` config — see `playwright.config.ts` at the repo root — or runnable directly for manual exploration. |

## Running them

```bash
node scripts/serve-app.js          # serves ../app on PORT (default 4173)
node scripts/test-runner.js         # same as `npx playwright test`, with any extra args forwarded
```

In normal use neither is called directly — `npm run test:e2e` (root `package.json`)
invokes `test-runner.js`, which in turn triggers Playwright's `webServer`, which
invokes `serve-app.js`.
