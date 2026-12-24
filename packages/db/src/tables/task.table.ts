import { text } from 'drizzle-orm/pg-core'
import { tenantTable, softDeleteColumns } from '../factory'

/**
 * Backend table for the `task` entity (see `@framework/core`'s `taskConfig`/`taskSchema`
 * for the validated shape every layer agrees on). Column set matches `taskOwnFieldsSchema`
 * exactly on purpose — the schema is the contract, the table is one of its implementations.
 */
export const tasksTable = tenantTable('tasks', (t) => ({
  title: t.text('title').notNull(),
  notes: text('notes'),
  status: t.text('status').notNull().default('open'),
  assigneeId: text('assignee_id'),
  ...softDeleteColumns(),
}))

export type TaskRow = typeof tasksTable.$inferSelect
export type NewTaskRow = typeof tasksTable.$inferInsert
