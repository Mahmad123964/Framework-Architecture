import { Hono } from 'hono'
import { AuditController } from '../controllers/audit.controller'

export function auditRoutes(controller: AuditController) {
  return new Hono().get('/', controller.list)
}
