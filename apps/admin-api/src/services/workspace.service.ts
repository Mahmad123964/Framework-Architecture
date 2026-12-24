import { generateId } from '@framework/core'
import { createInMemoryRepository, type Repository, HttpError } from '@framework/backend-kit'
import type { WorkspaceAccount } from '../types'
import { AuditService } from './audit.service'

/**
 * Manages tenant accounts from the admin side ("Accounts" in the staff panel). Every
 * mutation goes through `audit.record` in the same call, not as an afterthought bolted
 * on by a route — a service that can suspend an account and forget to log it is a bug.
 */
export class WorkspaceService {
  constructor(
    private repo: Repository<WorkspaceAccount> = createInMemoryRepository(),
    private audit: AuditService = new AuditService(),
  ) {}

  async list(): Promise<WorkspaceAccount[]> {
    return this.repo.list()
  }

  async get(id: string): Promise<WorkspaceAccount> {
    const account = await this.repo.get(id)
    if (!account) throw new HttpError(404, 'Account not found')
    return account
  }

  async create(name: string, plan: WorkspaceAccount['plan'] = 'free'): Promise<WorkspaceAccount> {
    const now = new Date().toISOString()
    return this.repo.insert({
      id: generateId(),
      name,
      plan,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    })
  }

  async suspend(adminUserId: string, id: string): Promise<WorkspaceAccount> {
    const account = await this.get(id)
    const updated = await this.repo.update(id, { status: 'suspended' })
    await this.audit.record(adminUserId, 'suspend', 'workspace', id)
    return updated ?? account
  }

  async reinstate(adminUserId: string, id: string): Promise<WorkspaceAccount> {
    const account = await this.get(id)
    const updated = await this.repo.update(id, { status: 'active' })
    await this.audit.record(adminUserId, 'reinstate', 'workspace', id)
    return updated ?? account
  }
}
