import type { RecordStateLockSpec, RowVisibilityRule } from './types'

export type Role = { id: string; name: string; isAdmin?: boolean }
export type Actor = { userId: string; teamId?: string; role: Role }

/** Whether `actor` may currently edit `record`, given the entity's state-lock spec (if any). */
export function canEditRecord(
  actor: Actor,
  record: Record<string, unknown>,
  lock?: RecordStateLockSpec,
): boolean {
  if (actor.role.isAdmin) return true
  if (!lock) return true
  const state = record[lock.stateField]
  if (typeof state !== 'string' || !lock.lockedStates.includes(state)) return true
  return false
}

/** Whether `actor` may read `record`, given the entity's row-visibility rule (if any). */
export function canReadRecord(
  actor: Actor,
  record: Record<string, unknown>,
  rule?: RowVisibilityRule,
): boolean {
  if (actor.role.isAdmin || !rule || rule.kind === 'all') return true
  if (rule.kind === 'own') return record[rule.ownerField] === actor.userId
  if (rule.kind === 'team') return record[rule.teamField] === actor.teamId
  return true
}
