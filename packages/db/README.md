# @framework/db

The backend's storage contract: Drizzle ORM table definitions plus hand-authored SQL
migrations. No live database connection is required to use this package as-is — it
defines *shape*, which `apps/api` currently backs with an in-memory repository
(`packages/backend-kit`) instead of a real Postgres connection. Swapping that
repository for a Drizzle-backed one would use the exports here unchanged.

## How it works

```
src/
├── factory.ts            # tenantTable() — every table goes through this, never pgTable() directly
└── tables/
    └── task.table.ts       # The "task" entity's columns, matching @framework/core's taskSchema
migrations/
└── 0001_init.sql          # Hand-authored initial migration (a real project generates this with drizzle-kit)
```

### Why a table factory

`tenantTable()` (in `factory.ts`) adds three things to every table automatically:
an `id` primary key, `workspaceId` (the multi-tenant scope column, read by Postgres
row-level security — see `migrations/0001_init.sql`'s `CREATE POLICY`), and the
`createdAt`/`updatedAt` audit columns. A table defined through this factory can't
forget one of those columns by accident; a table defined by calling `pgTable()`
directly could.

```ts
export const tasksTable = tenantTable('tasks', (t) => ({
  title: t.text('title').notNull(),
  status: t.text('status').notNull().default('open'),
  ...softDeleteColumns(),
}))
```

### Why the column set matches `taskSchema` exactly

`packages/core`'s `taskOwnFieldsSchema` is the contract every layer agrees to; this
table is one of its implementations (the storage one). If you add a field to the
schema, add the matching column here — the two are meant to be read side by side,
not derived from one another automatically (a real project might codegen one from
the other; this demo keeps them explicit so both are easy to read).

## Verifying it works

```bash
cd packages/db
npx tsx -e "
import { tasksTable } from './src/index.ts'
import { getTableColumns } from 'drizzle-orm'
console.log(Object.keys(getTableColumns(tasksTable)))
"
# → [ 'id', 'workspaceId', 'createdAt', 'updatedAt', 'title', 'notes', 'status', 'assigneeId', 'deletedAt' ]
```

This only proves the schema compiles and produces the right columns — it does not
connect to a database (there isn't one wired up in this demo).
