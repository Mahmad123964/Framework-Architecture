/**
 * The wire contract both sides agree on (mirrors `@shared/core/src/sync/types.ts` in the
 * original: a zod-validated shape shared, not duplicated, between client and server code).
 */

/** Every synced row carries a server-assigned, strictly increasing `version` — the
 * sync basis (NOT `updatedAt`, which only records wall-clock time and can't order two
 * offline edits made before either device learns of the other, per sync.md). */
export type SyncedRow = {
  id: string
  version: number
  deletedAt?: string | null
  [field: string]: unknown
}

export type PendingAction = {
  /** ULID-shaped so actions sort FIFO by id alone — see `@framework/core`'s `generateId`. */
  actionId: string
  entity: string
  op: 'upsert' | 'delete'
  /** The row as the device believes it should be, and the version it was based on
   * (0 for a brand new local row) — the server compares this to decide ack vs conflict. */
  baseVersion: number
  row: Omit<SyncedRow, 'version'>
}

export type PushResult =
  | { actionId: string; status: 'ok'; row: SyncedRow }
  /** The server's row had moved on past `baseVersion`; its current state comes back so
   * the device can reconcile instead of silently clobbering someone else's edit. */
  | { actionId: string; status: 'conflict'; serverRow: SyncedRow }

/** An opaque `(version, id)` keyset cursor, serialized as one string (per sync.md). */
export type Cursor = string

export type PullPage = {
  rows: SyncedRow[]
  nextCursor: Cursor
  hasMore: boolean
}

export function encodeCursor(version: number, id: string): Cursor {
  return `${version}|${id}`
}

export function decodeCursor(cursor: Cursor): { version: number; id: string } {
  const [version, id] = cursor.split('|')
  return { version: Number(version), id: id ?? '' }
}
