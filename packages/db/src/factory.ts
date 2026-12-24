import { pgTable, text, timestamp, type PgColumnsBuilders } from 'drizzle-orm/pg-core'

/**
 * Columns every multi-tenant table carries, defined once so a new table can't forget one:
 * the tenant scope (`workspaceId`, read by Postgres row-level security policies — see
 * database.md in the original architecture for how RLS reads it from a session GUC),
 * and the three audit timestamps.
 */
export function tenantColumns() {
  return {
    workspaceId: text('workspace_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  }
}

/** Soft-delete columns, added only for entities whose `EntityConfig.softDelete` is true. */
export function softDeleteColumns() {
  return {
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  }
}

/**
 * Table factory: every tenant-owned table is built through this instead of calling
 * `pgTable` directly, so `workspaceId` + audit columns can never be left off one table
 * by accident. Mirrors `MainTenantTable<T>()` in the original `@shared/main-db`.
 */
export function tenantTable<TColumns extends Record<string, unknown>>(
  name: string,
  columns: (helpers: PgColumnsBuilders) => TColumns,
) {
  return pgTable(name, (t) => ({
    id: t.text('id').primaryKey(),
    ...tenantColumns(),
    ...columns(t),
  }))
}
