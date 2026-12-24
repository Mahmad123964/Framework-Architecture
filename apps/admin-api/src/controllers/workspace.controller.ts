import type { Context } from 'hono'
import { WorkspaceService } from '../services/workspace.service'

export class WorkspaceController {
  constructor(private service = new WorkspaceService()) {}

  list = async (c: Context) => c.json({ data: await this.service.list() })

  get = async (c: Context) => c.json({ data: await this.service.get(c.req.param('id')) })

  create = async (c: Context) => {
    const { name, plan } = await c.req.json()
    return c.json({ data: await this.service.create(name, plan) }, 201)
  }

  suspend = async (c: Context) => {
    const { adminUserId } = c.get('adminActor')
    return c.json({ data: await this.service.suspend(adminUserId, c.req.param('id')) })
  }

  reinstate = async (c: Context) => {
    const { adminUserId } = c.get('adminActor')
    return c.json({ data: await this.service.reinstate(adminUserId, c.req.param('id')) })
  }
}
