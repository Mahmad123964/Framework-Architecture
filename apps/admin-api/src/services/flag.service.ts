import { generateId } from '@framework/core'
import { createInMemoryRepository, type Repository, HttpError } from '@framework/backend-kit'
import type { FeatureFlag } from '../types'
import { AuditService } from './audit.service'

/** Rollout flags staff can flip without a deploy — the dark-ship gate's admin side. */
export class FlagService {
  constructor(
    private repo: Repository<FeatureFlag> = createInMemoryRepository(),
    private audit: AuditService = new AuditService(),
  ) {}

  async list(): Promise<FeatureFlag[]> {
    return this.repo.list()
  }

  async define(key: string, description: string): Promise<FeatureFlag> {
    const now = new Date().toISOString()
    return this.repo.insert({
      id: generateId(),
      key,
      description,
      enabled: false,
      createdAt: now,
      updatedAt: now,
    })
  }

  async toggle(adminUserId: string, id: string, enabled: boolean): Promise<FeatureFlag> {
    const flag = await this.repo.get(id)
    if (!flag) throw new HttpError(404, 'Flag not found')
    const updated = await this.repo.update(id, { enabled })
    await this.audit.record(adminUserId, enabled ? 'enable-flag' : 'disable-flag', 'flag', id)
    return updated ?? flag
  }
}
