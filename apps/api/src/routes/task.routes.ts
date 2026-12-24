import { Hono } from 'hono'
import { TaskController } from '../controllers/task.controller'

const controller = new TaskController()

export const taskRoutes = new Hono()
  .get('/', controller.list)
  .post('/', controller.create)
  .get('/:id', controller.get)
  .patch('/:id', controller.update)
  .delete('/:id', controller.remove)
