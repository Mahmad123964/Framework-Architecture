/**
 * Storage-abstraction layer (the backend's analogue of the frontend's Adapter layer in
 * data-layers.md): a service only ever sees this interface, never the storage engine
 * behind it. Every backend app (`apps/api`, `apps/admin-api`, ...) shares this instead
 * of each rolling its own — a production build swaps the in-memory map for one backed
 * by `@framework/db` + PostgreSQL without touching a single service.
 */
export type Repository<T extends { id: string; deletedAt?: string | null }> = {
  get(id: string): Promise<T | undefined>
  list(filter?: Partial<T>): Promise<T[]>
  insert(row: T): Promise<T>
  update(id: string, patch: Partial<T>): Promise<T | undefined>
  /** Soft delete: stamps `deletedAt` rather than removing the row. */
  softDelete(id: string): Promise<boolean>
}

export function createInMemoryRepository<T extends { id: string; deletedAt?: string | null }>(
  seed: T[] = [],
): Repository<T> {
  const rows = new Map(seed.map((row) => [row.id, row]))

  return {
    async get(id) {
      const row = rows.get(id)
      return row && !row.deletedAt ? row : undefined
    },
    async list(filter) {
      const all = [...rows.values()].filter((row) => !row.deletedAt)
      if (!filter) return all
      return all.filter((row) => Object.entries(filter).every(([k, v]) => row[k as keyof T] === v))
    },
    async insert(row) {
      rows.set(row.id, row)
      return row
    },
    async update(id, patch) {
      const existing = rows.get(id)
      if (!existing) return undefined
      const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() }
      rows.set(id, updated)
      return updated
    },
    async softDelete(id) {
      const existing = rows.get(id)
      if (!existing) return false
      rows.set(id, { ...existing, deletedAt: new Date().toISOString() })
      return true
    },
  }
}
