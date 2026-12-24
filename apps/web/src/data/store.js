/**
 * STORE LAYER — the only layer that knows this is a "task" rather than a generic row.
 * Validates and preprocesses data before it ever reaches the collection, and maps the
 * collection's generic events to whatever the UI feature actually wants. A real build's
 * validation calls the same schema the backend validates against (`@framework/core`'s
 * `taskConfig.validation`); this standalone frontend demo re-states the same two rules
 * in plain JS since it has no bundler step to pull that package in.
 */
export function createTaskStore(collection) {
  function assertValid(fields) {
    if (!fields.title || typeof fields.title !== 'string' || fields.title.trim() === '') {
      throw new Error('Title is required')
    }
    if (fields.title.length > 200) {
      throw new Error('Title must be 200 characters or fewer')
    }
  }

  return {
    init: () => collection.init(),
    subscribe: (listener) => collection.subscribe(listener),
    list: () => collection.all(),
    get: (id) => collection.get(id),

    async create(fields) {
      assertValid(fields)
      const now = new Date().toISOString()
      return collection.insert({
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        status: 'open',
        ...fields,
      })
    },

    async save(id, fields) {
      const existing = collection.get(id)
      if (existing?.status === 'done' && 'title' in fields) {
        throw new Error('Cannot edit a done task')
      }
      assertValid({ ...existing, ...fields })
      return collection.update(id, { ...fields, updatedAt: new Date().toISOString() })
    },

    async remove(id) {
      return collection.remove(id)
    },
  }
}
