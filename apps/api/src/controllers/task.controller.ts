import type { Context } from 'hono'
import { TaskService } from '../services/task.service'

/**
 * HTTP-facing layer: pulls params/body off the request, calls the service, shapes the
 * response. No business rule lives here — that's the service's job, which is what lets
 * the service also be called from a script or a queue worker with no HTTP in sight.
 */
export class TaskController {
  constructor(private service = new TaskService()) {}

  list = async (c: Context) => {
    const tasks = await this.service.list(c.get('actor'))
    return c.json({ data: tasks })
  }

  get = async (c: Context) => {
    const task = await this.service.get(c.get('actor'), c.req.param('id'))
    return c.json({ data: task })
  }

  create = async (c: Context) => {
    const body = await c.req.json()
    const task = await this.service.create(c.get('actor'), body)
    return c.json({ data: task }, 201)
  }

  update = async (c: Context) => {
    const body = await c.req.json()
    const task = await this.service.update(c.get('actor'), c.req.param('id'), body)
    return c.json({ data: task })
  }

  remove = async (c: Context) => {
    await this.service.remove(c.get('actor'), c.req.param('id'))
    return c.body(null, 204)
  }
}
