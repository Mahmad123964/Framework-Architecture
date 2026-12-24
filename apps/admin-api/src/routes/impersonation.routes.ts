import { Hono } from 'hono'
import { ImpersonationController } from '../controllers/impersonation.controller'

export function impersonationRoutes(controller: ImpersonationController) {
  return new Hono().post('/:workspaceId/impersonate', controller.grant)
}
