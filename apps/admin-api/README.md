# @framework/admin-api

The internal staff API behind `apps/admin`. A separate identity domain from
`apps/api`: an admin token here never grants tenant-data access, and the two apps
share no auth code on purpose (see [`apps/README.md`](../README.md)).

## How it works

```
src/
├── app.ts                       # Composition root — also where all services are wired to ONE shared AuditService
├── server.ts
├── types.ts                       # WorkspaceAccount, FeatureFlag, AdminAuditEntry, AdminActor
├── middleware/
│   └── adminAuth.ts                # requireAdmin (authenticates staff) + requireStaffAdmin (authorizes mutations)
├── routes/ , controllers/         # Same thin layering as apps/api
└── services/
    ├── audit.service.ts            # Append-only log of every privileged action — who, what, on which account, when
    ├── workspace.service.ts        # Manage tenant accounts (list/create/suspend/reinstate)
    ├── flag.service.ts             # Rollout feature flags staff can flip without a deploy
    └── impersonation.service.ts    # Issues short-lived, ALWAYS-read-only grants to view a tenant's workspace
```

### Two authority levels, not one

`support` staff can read accounts/flags and request a read-only impersonation grant.
Only `staff-admin` can create/suspend an account or toggle a flag — enforced by
`requireStaffAdmin`, applied per-route in `routes/*.routes.ts`, not as a single global
gate. A `support` token hitting a staff-admin-only route gets a 403, not a silent
no-op.

### The audit trail is not optional

`WorkspaceService.suspend()` and `FlagService.toggle()` call `audit.record(...)` in
the same method that performs the mutation — there's no route-level "and also log
this" step that a new endpoint could forget. All three mutating services
(`workspace`, `flag`, `impersonation`) are constructed in `app.ts` sharing **one**
`AuditService` instance, so `/audit` always reflects every privileged action, not just
some of them.

### Impersonation is read-only by construction

`ImpersonationGrant.readOnly` is typed as the literal `true`, not `boolean` — there is
no code path that can issue a writable grant. It also refuses to issue a grant for a
suspended account (409) and expires after 15 minutes.

## Running it

```bash
cd apps/admin-api
npm run dev          # http://localhost:8788
```

## Verifying it works

```bash
SUPPORT="Bearer alice:support"
ADMIN="Bearer bob:staff-admin"

curl -X POST http://localhost:8788/accounts -H "Authorization: $SUPPORT" \
  -H "Content-Type: application/json" -d '{"name":"Acme Co"}'
# → 403, support cannot create an account

CREATED=$(curl -s -X POST http://localhost:8788/accounts -H "Authorization: $ADMIN" \
  -H "Content-Type: application/json" -d '{"name":"Acme Co","plan":"pro"}')
# → 201

curl -X POST http://localhost:8788/accounts/<id>/suspend -H "Authorization: $ADMIN"
curl -X POST http://localhost:8788/accounts/<id>/impersonate -H "Authorization: $SUPPORT"
# → 409, cannot impersonate a suspended account

curl -X POST http://localhost:8788/accounts/<id>/reinstate -H "Authorization: $ADMIN"
curl -X POST http://localhost:8788/accounts/<id>/impersonate -H "Authorization: $SUPPORT"
# → 201, a read-only grant

curl "http://localhost:8788/audit?targetId=<id>" -H "Authorization: $SUPPORT"
# → every action above, newest first, with the actorId who did it
```

Every line above was run against a live instance (support/staff-admin split, 403/409
cases included) while this app was built.
