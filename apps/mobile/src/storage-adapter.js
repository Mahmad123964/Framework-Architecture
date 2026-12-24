import { isNativePlatform } from './platform.js'

/**
 * The same `Repository`-shaped adapter interface as `apps/web/src/data/adapter.js`
 * and `packages/backend-kit`'s `Repository<T>` — one contract, a different
 * implementation per platform. `apps/web` on its own only ever needs the web one;
 * this module is what the native shell adds: picking the right implementation once,
 * at boot, so every other layer (collection, store, reactive) stays unaware a
 * platform choice was ever made.
 */
export function createPlatformStorageAdapter(storageKey) {
  if (isNativePlatform()) {
    // Production: `@capacitor-community/sqlite`, matching `db/drivers/capacitor.driver.ts`
    // in the original — a real on-device SQLite file, not a web-only key/value store.
    return createNativeStubAdapter(storageKey)
  }
  return createWebAdapter(storageKey)
}

function createWebAdapter(storageKey) {
  function readAll() {
    return JSON.parse(localStorage.getItem(storageKey) || '[]')
  }
  function writeAll(rows) {
    localStorage.setItem(storageKey, JSON.stringify(rows))
  }
  return {
    async find() {
      return readAll()
    },
    async save(row) {
      const rows = readAll()
      const i = rows.findIndex((r) => r.id === row.id)
      if (i === -1) rows.push(row)
      else rows[i] = row
      writeAll(rows)
      return row
    },
  }
}

/** Stands in for the native SQLite adapter — same shape, so swapping it in is a one-line change. */
function createNativeStubAdapter(storageKey) {
  const rows = []
  return {
    async find() {
      return rows
    },
    async save(row) {
      const i = rows.findIndex((r) => r.id === row.id)
      if (i === -1) rows.push(row)
      else rows[i] = row
      return row
    },
  }
}
