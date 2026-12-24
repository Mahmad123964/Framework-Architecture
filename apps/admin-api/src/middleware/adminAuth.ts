import type { MiddlewareHandler } from 'hono'
import type { AdminActor } from '../types'

declare module 'hono' {
  interface ContextVariableMap {
    adminActor: AdminActor
    requestId: string
  }
}

/**
 * Authenticates an internal staff member — a separate identity domain from a tenant
 * user (apps/api's `requireAuth`). An admin token never grants tenant-data access by
 * itself; each route below still decides what a `support` vs `staff-admin` authority
 * may do (see `requireStaffAdmin`).
 */
export const requireAdmin: MiddlewareHandler = async (c, next) => {
  const auth = c.req.header('authorization')
  if (!auth?.startsWith('Bearer ')) return c.json({ error: 'Unauthorized' }, 401)

  const [adminUserId, authority] = auth.slice('Bearer '.length).split(':')
  if (!adminUserId || (authority !== 'support' && authority !== 'staff-admin')) {
    return c.json({ error: 'Invalid admin token' }, 401)
  }
  c.set('adminActor', { adminUserId, authority })
  await next()
}

/** Gate for actions a `support` staffer must not take (suspending an account, toggling a flag). */
export const requireStaffAdmin: MiddlewareHandler = async (c, next) => {
  if (c.get('adminActor').authority !== 'staff-admin') {
    return c.json({ error: 'Requires staff-admin authority' }, 403)
  }
  await next()
}
