import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { requestContext, errorHandler } from '@framework/backend-kit'
import { requireAuth } from './middleware/auth'
import { taskRoutes } from './routes/task.routes'

/**
 * Assembles the app: middleware chain, then mounted route groups. Separated from the
 * server bootstrap (server.ts) so a test can import `app` and send it requests directly,
 * with no real network socket involved.
 */
export const app = new Hono()

app.use('*', requestContext)
app.use('*', cors())
app.onError(errorHandler)

app.get('/health', (c) => c.json({ status: 'ok' }))

app.use('/tasks/*', requireAuth)
app.route('/tasks', taskRoutes)
