import type { PendingAction, PullPage, PushResult, SyncedRow } from './types'
import { encodeCursor, decodeCursor } from './types'

const PAGE_SIZE = 100

/**
 * The server side of the sync protocol: the single source of truth every device
 * eventually converges on. Row-level last-write-wins, enforced here (not trusted from
 * the client): a push only succeeds if it was based on the row's CURRENT version;
 * otherwise the device gets the server's current row back instead of overwriting it
 * blind, and reconciles on its next local write.
 */
export function createSyncServer() {
  const rows = new Map<string, SyncedRow>()
  let versionCounter = 0

  function nextVersion(): number {
    versionCounter += 1
    return versionCounter
  }

  return {
    /** Apply a batch of actions in order; one result per action (never throws mid-batch). */
    push(actions: PendingAction[]): PushResult[] {
      return actions.map((action): PushResult => {
        const current = rows.get(action.row.id)
        const currentVersion = current?.version ?? 0

        if (currentVersion !== action.baseVersion) {
          return { actionId: action.actionId, status: 'conflict', serverRow: current! }
        }

        const row: SyncedRow = {
          ...action.row,
          version: nextVersion(),
          deletedAt: action.op === 'delete' ? new Date().toISOString() : action.row.deletedAt ?? null,
        }
        rows.set(row.id, row)
        return { actionId: action.actionId, status: 'ok', row }
      })
    },

    /** Page every row whose version is past the cursor, oldest first. */
    pull(cursor: string): PullPage {
      const { version: afterVersion, id: afterId } = decodeCursor(cursor || '0|')
      const sorted = [...rows.values()].sort((a, b) => a.version - b.version || a.id.localeCompare(b.id))
      const start = sorted.findIndex(
        (row) => row.version > afterVersion || (row.version === afterVersion && row.id > afterId),
      )
      const page = start === -1 ? [] : sorted.slice(start, start + PAGE_SIZE)
      const hasMore = start !== -1 && start + PAGE_SIZE < sorted.length
      const last = page.at(-1)
      return {
        rows: page,
        nextCursor: last ? encodeCursor(last.version, last.id) : cursor,
        hasMore,
      }
    },
  }
}

export type SyncServer = ReturnType<typeof createSyncServer>
