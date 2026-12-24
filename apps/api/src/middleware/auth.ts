import type { MiddlewareHandler } from 'hono'
import type { Actor } from '@framework/core'

declare module 'hono' {
  interface ContextVariableMap {
    actor: Actor
    requestId: string
  }
}

/**
 * Stand-in for the real session/JWT verification step (the original backend verifies against
 * its auth service's JWKS; see @architecture/architecture.md). Reads a bearer token and resolves
 * it to an actor. Swap the body for real verification — every route below reads `c.get('actor')`
 * and never the raw header, so that swap is the only thing that changes.
 */
export const requireAuth: MiddlewareHandler = async (c, next) => {
  const auth = c.req.header('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
  const token = auth.slice('Bearer '.length)

  // Demo-only decoding: a real token is a verified JWT, not `userId:teamId:role`.
  const [userId, teamId, roleName] = token.split(':')
  if (!userId || !roleName) {
    return c.json({ error: 'Invalid token' }, 401)
  }

  c.set('actor', {
    userId,
    teamId,
    role: { id: roleName, name: roleName, isAdmin: roleName === 'admin' },
  })
  await next()
}
