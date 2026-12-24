# @framework/admin

The browser UI for `apps/admin-api` — an internal staff tool, not the product. Plain
HTML/JS, no framework, no bundler: an internal tool's UI investment is deliberately
much smaller than `apps/web`'s.

## How it works

```
index.html              # Three sections: Accounts, Feature Flags, Audit Log — all static markup
src/
├── api-client.js         # The only file that knows the admin-api base URL and how the bearer token is attached
└── main.js               # Fetches + renders each section, wires up button clicks via event delegation
```

There's no data-layers stack here (compare `apps/web`) — each section just calls
`adminFetch(path)` on load and after every mutation, then re-renders its own `<tbody>`.
That's the right amount of architecture for a tool a handful of staff use, versus the
reactive/store/collection stack a product frontend needs.

### Auth

Paste an admin token into the field at the top: `<adminUserId>:<authority>`, e.g.
`bob:staff-admin` or `alice:support` (see `apps/admin-api`'s demo-only auth scheme).
The token is kept in `localStorage` and attached to every request by `api-client.js`.

## Running it

Needs `apps/admin-api` running first (defaults to `http://localhost:8788`; override
with `window.__ADMIN_API_BASE__` if you change its port).

```bash
cd apps/admin-api && npm run dev   # terminal 1
cd apps/admin && npm run dev        # terminal 2 — http://localhost:5174
```

## Verifying it works

Open `http://localhost:5174`, paste `alice:support` as the token:
- Accounts/Flags/Audit all load (read access works)
- Typing an account name and clicking "Create account" fails silently with an alert
  (`support` lacks `staff-admin` authority — matches `admin-api`'s 403)

Switch the token to `bob:staff-admin`:
- Create an account, suspend it, toggle a flag, request an impersonation grant — each
  action immediately shows up in the Audit Log table below, newest first.

This exact flow was driven headlessly with Playwright while the app was built,
including asserting the support-token create attempt leaves the accounts table
unchanged.
