import { generateId } from '@framework/core'
import type { PendingAction } from './types'

/**
 * Strict-FIFO queue of not-yet-acknowledged local writes. A device appends to it the
 * instant a user edits something (before any network call), and the engine drains it
 * in order — so an offline session queues edits exactly as it would make them online,
 * and a flaky connection never reorders them.
 */
export function createOutbox() {
  const pending: PendingAction[] = []

  return {
    enqueue(entity: string, op: PendingAction['op'], baseVersion: number, row: PendingAction['row']) {
      const action: PendingAction = { actionId: generateId(), entity, op, baseVersion, row }
      pending.push(action)
      return action
    },
    peekBatch(size = 50): PendingAction[] {
      return pending.slice(0, size)
    },
    /** Remove acknowledged (or permanently failed) actions by id; order of the rest is untouched. */
    remove(actionIds: string[]) {
      const toRemove = new Set(actionIds)
      for (let i = pending.length - 1; i >= 0; i -= 1) {
        if (toRemove.has(pending[i].actionId)) pending.splice(i, 1)
      }
    },
    isEmpty() {
      return pending.length === 0
    },
    size() {
      return pending.length
    },
  }
}

export type Outbox = ReturnType<typeof createOutbox>
