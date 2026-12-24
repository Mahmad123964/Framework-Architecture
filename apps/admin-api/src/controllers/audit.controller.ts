import type { Context } from 'hono'
import { AuditService } from '../services/audit.service'

export class AuditController {
  constructor(private service = new AuditService()) {}

  list = async (c: Context) => {
    const targetId = c.req.query('targetId')
    const data = await this.service.list(targetId ? { targetId } : undefined)
    return c.json({ data })
  }
}
