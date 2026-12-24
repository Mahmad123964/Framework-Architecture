/**
 * ADAPTER LAYER — abstracts the storage engine behind a fixed query surface
 * (get / find / save / updateWhere / removeWhere). A Collection never touches
 * `localStorage` directly; swapping this for an OPFS-SQLite adapter later
 * would change only this file.
 */
export function createLocalStorageAdapter(storageKey) {
  function readAll() {
    return JSON.parse(localStorage.getItem(storageKey) || '[]')
  }
  function writeAll(rows) {
    localStorage.setItem(storageKey, JSON.stringify(rows))
  }

  return {
    async get(id) {
      return readAll().find((row) => row.id === id)
    },
    async find(predicate) {
      return readAll().filter(predicate ?? (() => true))
    },
    async save(row) {
      const rows = readAll()
      const index = rows.findIndex((r) => r.id === row.id)
      if (index === -1) rows.push(row)
      else rows[index] = row
      writeAll(rows)
      return row
    },
    async updateWhere(predicate, patch) {
      const rows = readAll()
      let count = 0
      const next = rows.map((row) => {
        if (!predicate(row)) return row
        count += 1
        return { ...row, ...patch }
      })
      writeAll(next)
      return count
    },
    async removeWhere(predicate) {
      const rows = readAll()
      const kept = rows.filter((row) => !predicate(row))
      writeAll(kept)
      return rows.length - kept.length
    },
  }
}
