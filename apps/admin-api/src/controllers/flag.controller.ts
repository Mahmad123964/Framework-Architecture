import type { Context } from 'hono'
import { FlagService } from '../services/flag.service'

export class FlagController {
  constructor(private service = new FlagService()) {}

  list = async (c: Context) => c.json({ data: await this.service.list() })

  define = async (c: Context) => {
    const { key, description } = await c.req.json()
    return c.json({ data: await this.service.define(key, description) }, 201)
  }

  toggle = async (c: Context) => {
    const { adminUserId } = c.get('adminActor')
    const { enabled } = await c.req.json()
    return c.json({ data: await this.service.toggle(adminUserId, c.req.param('id'), Boolean(enabled)) })
  }
}
