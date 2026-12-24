import type { Context } from 'hono'
import { ImpersonationService } from '../services/impersonation.service'

export class ImpersonationController {
  constructor(private service: ImpersonationService) {}

  grant = async (c: Context) => {
    const { adminUserId } = c.get('adminActor')
    const grant = await this.service.grant(adminUserId, c.req.param('workspaceId'))
    return c.json({ data: grant }, 201)
  }
}
