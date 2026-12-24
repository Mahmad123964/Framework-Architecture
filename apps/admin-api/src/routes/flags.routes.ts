import { Hono } from 'hono'
import { FlagController } from '../controllers/flag.controller'
import { requireStaffAdmin } from '../middleware/adminAuth'

export function flagsRoutes(controller: FlagController) {
  return new Hono()
    .get('/', controller.list)
    .post('/', requireStaffAdmin, controller.define)
    .patch('/:id', requireStaffAdmin, controller.toggle)
}
