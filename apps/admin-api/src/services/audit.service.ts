import { generateId } from '@framework/core'
import { createInMemoryRepository, type Repository } from '@framework/backend-kit'
import type { AdminAuditEntry } from '../types'

/**
 * Every privileged action an internal staff member takes gets a row here — who, what,
 * on which account, when. Append-only: nothing in this service ever updates or deletes
 * an entry, because an audit trail that can be edited after the fact isn't one.
 */
export class AuditService {
  constructor(private repo: Repository<AdminAuditEntry> = createInMemoryRepository()) {}

  async record(actorId: string, action: string, targetType: string, targetId: string): Promise<void> {
    const now = new Date().toISOString()
    await this.repo.insert({
      id: generateId(),
      actorId,
      action,
      targetType,
      targetId,
      createdAt: now,
      updatedAt: now,
    })
  }

  async list(filter?: Partial<AdminAuditEntry>): Promise<AdminAuditEntry[]> {
    const entries = await this.repo.list(filter)
    return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}
