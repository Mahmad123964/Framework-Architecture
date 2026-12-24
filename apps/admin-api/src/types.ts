/**
 * The admin surface's own record shapes. Deliberately separate from `@framework/core`'s
 * tenant entities (`taskConfig` etc.): these describe tenants from the OUTSIDE (internal
 * staff managing accounts), never a tenant's own data, so they stay in their own app
 * instead of being mixed into the tenant entity registry.
 */

export type WorkspaceAccount = {
  id: string
  name: string
  plan: 'free' | 'pro' | 'enterprise'
  status: 'active' | 'suspended'
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
}

export type FeatureFlag = {
  id: string
  key: string
  description: string
  enabled: boolean
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
}

export type AdminAuditEntry = {
  id: string
  actorId: string
  action: string
  targetType: string
  targetId: string
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
}

/** An internal staff member's authority level — distinct from a tenant user's role. */
export type AdminActor = {
  adminUserId: string
  authority: 'support' | 'staff-admin'
}
