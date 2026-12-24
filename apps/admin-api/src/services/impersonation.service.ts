import { generateId } from '@framework/core'
import { HttpError } from '@framework/backend-kit'
import { AuditService } from './audit.service'
import { WorkspaceService } from './workspace.service'

export type ImpersonationGrant = {
  token: string
  workspaceId: string
  readOnly: true
  expiresAt: string
}

const GRANT_TTL_MS = 15 * 60 * 1000

/**
 * Lets support staff see a tenant's workspace as that tenant would, to reproduce a bug
 * — never write to it: `readOnly` is always `true` here, not a toggle, because this
 * surface issuing a writable grant is exactly the privilege-escalation path an audit
 * trail alone can't fully close. Every grant is logged and expires quickly.
 */
export class ImpersonationService {
  constructor(
    private workspaces: WorkspaceService = new WorkspaceService(),
    private audit: AuditService = new AuditService(),
  ) {}

  async grant(adminUserId: string, workspaceId: string): Promise<ImpersonationGrant> {
    const account = await this.workspaces.get(workspaceId)
    if (account.status === 'suspended') {
      throw new HttpError(409, 'Cannot impersonate a suspended account')
    }
    await this.audit.record(adminUserId, 'impersonate-readonly', 'workspace', workspaceId)
    return {
      token: generateId(32),
      workspaceId,
      readOnly: true,
      expiresAt: new Date(Date.now() + GRANT_TTL_MS).toISOString(),
    }
  }
}
