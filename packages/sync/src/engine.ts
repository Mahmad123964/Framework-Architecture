import { createOutbox } from './outbox'
import type { SyncServer } from './server'
import type { SyncedRow } from './types'

/**
 * One device's view of a single entity. Capture (local edits) only ever touches
 * `local` + `outbox`; push/pull are the only two places the network is involved, so a
 * UI layer calling `capture*` works identically online or offline. Mirrors the
 * frontend `SyncEngine` in sync.md: push drains the outbox and fans out ack/conflict,
 * pull pages the server's changes into the local store.
 */
export function createSyncEngine(entity: string, server: SyncServer) {
  const local = new Map<string, SyncedRow>()
  const outbox = createOutbox()
  let cursor = ''

  function applyIncoming(row: SyncedRow) {
    if (row.deletedAt) local.delete(row.id)
    else local.set(row.id, row)
  }

  return {
    local,
    outbox,

    /** A user creates or edits a row locally — queued, applied optimistically, not yet synced. */
    captureUpsert(row: Omit<SyncedRow, 'version'>) {
      const existing = local.get(row.id)
      const baseVersion = existing?.version ?? 0
      outbox.enqueue(entity, 'upsert', baseVersion, row)
      local.set(row.id, { ...row, version: baseVersion }) // optimistic; the real version lands on push ack
    },

    captureDelete(id: string) {
      const existing = local.get(id)
      if (!existing) return
      outbox.enqueue(entity, 'delete', existing.version, existing)
    },

    /** Drain the outbox to the server; conflicts are returned, not silently resolved. */
    async push(): Promise<{ acked: number; conflicts: SyncedRow[] }> {
      const batch = outbox.peekBatch()
      if (batch.length === 0) return { acked: 0, conflicts: [] }

      const results = server.push(batch)
      const acked: string[] = []
      const conflicts: SyncedRow[] = []

      for (const result of results) {
        if (result.status === 'ok') {
          applyIncoming(result.row)
          acked.push(result.actionId)
        } else {
          // Server wins: adopt its row now. The user's unseen edit stays queued only if
          // they edit again after seeing the reconciled value — never re-sent blind.
          applyIncoming(result.serverRow)
          acked.push(result.actionId)
          conflicts.push(result.serverRow)
        }
      }
      outbox.remove(acked)
      return { acked: acked.length, conflicts }
    },

    /** Pull every change since this device's last cursor, paging until caught up. */
    async pull(): Promise<number> {
      let total = 0
      for (;;) {
        const page = server.pull(cursor)
        for (const row of page.rows) applyIncoming(row)
        total += page.rows.length
        cursor = page.nextCursor
        if (!page.hasMore) break
      }
      return total
    },
  }
}

export type SyncEngine = ReturnType<typeof createSyncEngine>
