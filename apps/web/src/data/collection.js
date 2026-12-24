/**
 * COLLECTION LAYER — entity orchestration on top of an adapter. Tracks an in-memory
 * cache, emits a changeset `{ added, modified, removed }` on every mutation, and lets
 * other layers subscribe instead of polling storage. This is the seam a sync engine
 * would also register remote changes through, in a build that has one.
 */
export function createCollection(adapter) {
  const cache = new Map()
  const listeners = new Set()

  function emit(changeset) {
    for (const listener of listeners) listener(changeset)
  }

  async function hydrate() {
    const rows = await adapter.find()
    cache.clear()
    for (const row of rows) cache.set(row.id, row)
  }

  return {
    async init() {
      await hydrate()
    },
    all() {
      return [...cache.values()]
    },
    get(id) {
      return cache.get(id)
    },
    async insert(row) {
      await adapter.save(row)
      cache.set(row.id, row)
      emit({ added: [row], modified: [], removed: [] })
      return row
    },
    async update(id, patch) {
      const existing = cache.get(id)
      if (!existing) throw new Error(`No record ${id} in collection`)
      const updated = { ...existing, ...patch }
      await adapter.save(updated)
      cache.set(id, updated)
      emit({ added: [], modified: [updated], removed: [] })
      return updated
    },
    async remove(id) {
      const existing = cache.get(id)
      if (!existing) return
      await adapter.removeWhere((row) => row.id === id)
      cache.delete(id)
      emit({ added: [], modified: [], removed: [existing] })
    },
    /** Returns an unsubscribe function — the reactive layer's responsibility to call it. */
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
