import type { ErrorHandler } from 'hono'
import { ZodError } from 'zod'
import { HttpError } from './httpError'

/** Last stop for anything a route/controller throws. Zod errors become 400s with field detail. */
export const errorHandler: ErrorHandler = (err, c) => {
  const requestId = c.get('requestId')

  if (err instanceof ZodError) {
    return c.json({ error: 'Validation failed', issues: err.issues, requestId }, 400)
  }
  if (err instanceof HttpError) {
    return c.json({ error: err.message, requestId }, err.status as 400)
  }

  console.error(`[${requestId}]`, err)
  return c.json({ error: 'Internal server error', requestId }, 500)
}
