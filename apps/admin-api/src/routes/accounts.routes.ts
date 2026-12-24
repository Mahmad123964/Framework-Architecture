import { Hono } from 'hono'
import { WorkspaceController } from '../controllers/workspace.controller'
import { requireStaffAdmin } from '../middleware/adminAuth'

export function accountsRoutes(controller: WorkspaceController) {
  return new Hono()
    .get('/', controller.list)
    .post('/', requireStaffAdmin, controller.create)
    .get('/:id', controller.get)
    .post('/:id/suspend', requireStaffAdmin, controller.suspend)
    .post('/:id/reinstate', requireStaffAdmin, controller.reinstate)
}
