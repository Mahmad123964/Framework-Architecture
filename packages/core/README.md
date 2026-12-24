# @framework/core

The entity/config system every other layer in this repo builds on. An entity exists
once it has a declarative config object describing it — every layer that needs to
know about that entity (API validation, permission checks, labels) reads the same
object instead of re-stating the rules.

## How it works

```
src/
├── base/
│   ├── id.ts              # Shared id generation + shape validation
│   ├── base.schema.ts      # Fields every record has (id, timestamps, soft-delete)
│   └── entity-config.ts    # The EntityConfig<T> type + defineEntity() helper
├── permissions/
│   ├── types.ts            # Shapes an entity declares defaults for (state locks, assignment, row visibility)
│   └── resolve.ts          # canEditRecord() / canReadRecord() — evaluates those shapes against an actor + a record
├── i18n/
│   └── index.ts            # $t`...` tag: translate-key pattern with {placeholder} interpolation
└── entities/
    └── task/
        ├── task.schema.ts   # Zod schema for the example "task" entity
        └── task.config.ts   # Its EntityConfig: label, icon, validation, permission defaults
```

### The pattern, concretely

`task.config.ts` declares, once:

```ts
export const taskConfig = defineEntity({
  entity: 'task',
  validation: taskOwnFieldsSchema,
  defaultPermissions: {
    recordStateLock: { stateField: 'status', lockedStates: ['done'], exemptFields: ['notes'] },
    assignmentRule: { assigneeField: 'assigneeId' },
    rowVisibilityRule: { kind: 'team', teamField: 'teamId' },
  },
})
```

`apps/api`'s `TaskService` then calls `taskConfig.validation.parse(input)` to validate
a request body, and `canEditRecord(actor, record, taskConfig.defaultPermissions.recordStateLock)`
to check whether a `done` task can still be edited — the service never hand-writes
either rule itself. Add a second entity by writing one more `*.config.ts` file; no
other layer's code changes.

## Why "task" and not the e2e suite's "item"

Deliberately a different example entity from the one used in `e2e/` and `app/` — this
package is consumed by `apps/api`, `packages/db` and `packages/sync`'s example, while
`e2e`/`app` are a self-contained, separate demonstration of the testing layer alone.
Reusing the same entity across those two groups would make it harder to see which
files belong to which demo.

## Verifying it works

No test file is checked in (kept out to avoid clutter), but this snippet is how it
was verified while building it — paste it into a scratch `.ts` file anywhere in this
package and run it with `npx tsx`:

```ts
import { generateId, taskConfig, taskSchema, canEditRecord } from './src/index.ts'

const id = generateId()
const record = taskSchema.parse({
  id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  title: 'Write the core layer', status: 'done',
})
console.log(canEditRecord({ userId: 'u1', role: { id: 'r1', name: 'member' } }, record,
  taskConfig.defaultPermissions?.recordStateLock)) // false — locked once "done"
```
