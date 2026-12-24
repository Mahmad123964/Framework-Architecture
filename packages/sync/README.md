# @framework/sync

An offline-first sync engine: a device queues edits locally, pushes them when it's
online, pulls what other devices have pushed, and reconciles conflicts without ever
silently overwriting someone else's edit. Transport-agnostic — no HTTP or WebSocket
code in here — so the whole thing can be exercised in-process, as the example does.

## How it works

```
src/
├── types.ts       # The wire contract: SyncedRow, PendingAction, PushResult, Cursor
├── outbox.ts       # createOutbox() — a strict-FIFO queue of not-yet-acknowledged local writes
├── server.ts       # createSyncServer() — the authoritative store: push (LWW-enforced) + pull (paged, cursor-based)
└── engine.ts       # createSyncEngine() — ties one device's local store + outbox to a server
examples/
└── two-device-sync.ts   # Runnable scenario: two devices edit the same row offline, then converge
```

### The core idea: version, not timestamp, is the sync basis

Every row has a server-assigned, strictly increasing `version`. A push includes the
`baseVersion` the device *thinks* the row is at; the server only applies the write if
that still matches the row's current version. If another device's edit landed first,
the push comes back as a `conflict` carrying the server's current row — the losing
device adopts it immediately (no silent data loss) instead of the server guessing
which edit "should" win by wall-clock time, which can't be trusted across devices
that were both offline.

### Reading the example

```bash
npx tsx packages/sync/examples/two-device-sync.ts
```

Walks through: device A creates a task → pushes → device B pulls it. Both devices
then edit the *same* row while offline. A reconnects first and its push succeeds
cleanly. B reconnects next; its `baseVersion` is now stale, so the server returns a
`conflict` with its current row; B adopts it. Both devices then pull and end up
byte-for-byte identical — the script's last line asserts this and prints `true`.

### `Outbox` — why strict FIFO matters

A user's edits are queued in the order they made them, before any network call. The
engine drains the outbox in that same order on every push, so a flaky connection
can delay a sync but can never reorder what the user did.

## Verifying it works

The example above *is* the verification — it was run and its output (including the
"Converged: true" line) checked while this package was built. Re-run it any time; it
has no external dependencies beyond `@framework/core` (for `generateId`).
