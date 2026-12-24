/**
 * Permission shapes an entity config can declare defaults for. Kept as types here (not
 * resolvers) so an entity's defaults live next to the rest of its config — the resolver
 * that actually evaluates them against a role and a record lives in the backend/frontend
 * layer that has a role and a record to evaluate against.
 */

/** Locks a record against edits once it reaches a given state, e.g. an invoice once paid. */
export type RecordStateLockSpec = {
  /** The field holding the record's state, e.g. "status". */
  stateField: string
  /** States in which the record is locked. */
  lockedStates: string[]
  /** Fields still editable even while locked (e.g. internal notes). */
  exemptFields?: string[]
}

/** Restricts who a record can be assigned to. */
export type AssignmentRule = {
  assigneeField: string
  /** If set, only roles in this list may be the assignee. */
  allowedRoles?: string[]
}

/** Row-level read visibility: a user only sees rows matching this rule. */
export type RowVisibilityRule =
  | { kind: 'own'; ownerField: string }
  | { kind: 'team'; teamField: string }
  | { kind: 'all' }

export type EntityPermissionDefaults = {
  recordStateLock?: RecordStateLockSpec
  assignmentRule?: AssignmentRule
  rowVisibilityRule?: RowVisibilityRule
}
