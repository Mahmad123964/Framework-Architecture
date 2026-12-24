import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { requestContext, errorHandler } from '@framework/backend-kit'
import { requireAdmin } from './middleware/adminAuth'
import { AuditService } from './services/audit.service'
import { WorkspaceService } from './services/workspace.service'
import { FlagService } from './services/flag.service'
import { ImpersonationService } from './services/impersonation.service'
import { WorkspaceController } from './controllers/workspace.controller'
import { FlagController } from './controllers/flag.controller'
import { AuditController } from './controllers/audit.controller'
import { ImpersonationController } from './controllers/impersonation.controller'
import { accountsRoutes } from './routes/accounts.routes'
import { flagsRoutes } from './routes/flags.routes'
import { auditRoutes } from './routes/audit.routes'
import { impersonationRoutes } from './routes/impersonation.routes'

/**
 * Composition root: one `AuditService` instance, threaded into every service that
 * writes to it, so a suspend on /accounts and a read on /audit agree on the same log
 * — the opposite of each service quietly defaulting to its own in-memory store.
 */
const auditService = new AuditService()
const workspaceService = new WorkspaceService(undefined, auditService)
const flagService = new FlagService(undefined, auditService)
const impersonationService = new ImpersonationService(workspaceService, auditService)

// Demo seed data, so the admin UI has something to show on a fresh boot.
await flagService.define('new-scheduling-ui', 'Rolls out the redesigned scheduling screen')
await flagService.define('beta-reporting', 'Enables the beta reporting dashboard')

export const app = new Hono()

app.use('*', requestContext)
app.use('*', cors())
app.onError(errorHandler)

app.get('/health', (c) => c.json({ status: 'ok' }))

app.use('*', requireAdmin)
app.route('/accounts', accountsRoutes(new WorkspaceController(workspaceService)))
app.route('/flags', flagsRoutes(new FlagController(flagService)))
app.route('/audit', auditRoutes(new AuditController(auditService)))
app.route('/accounts', impersonationRoutes(new ImpersonationController(impersonationService)))
