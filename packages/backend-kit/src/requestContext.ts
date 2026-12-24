import type { MiddlewareHandler } from 'hono'
import { generateId } from '@framework/core'

declare module 'hono' {
  interface ContextVariableMap {
    requestId: string
  }
}

/**
 * Stamps every request with an id before anything else runs, so a log line, an error
 * report and the response header all point at the same request without extra plumbing.
 * Shared by every backend app — a request id means the same thing everywhere.
 */
export const requestContext: MiddlewareHandler = async (c, next) => {
  const requestId = c.req.header('x-request-id') ?? generateId()
  c.set('requestId', requestId)
  c.header('x-request-id', requestId)
  await next()
}
