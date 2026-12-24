import {
  generateId,
  taskConfig,
  type TaskInput,
  type TaskRecord,
  canEditRecord,
  canReadRecord,
  type Actor,
} from '@framework/core'
import { createInMemoryRepository, type Repository, HttpError } from '@framework/backend-kit'

/**
 * Business logic for the task entity: the one place that knows both "what a task is"
 * (from `taskConfig`, the core layer) and "what storage looks like" (the repository).
 * Controllers call this, never the repository directly — keeps HTTP concerns (status
 * codes, request parsing) out of anything that also has to run from a script or a job.
 */
export class TaskService {
  constructor(private repo: Repository<TaskRecord> = createInMemoryRepository()) {}

  async list(actor: Actor): Promise<TaskRecord[]> {
    const all = await this.repo.list()
    return all.filter((task) =>
      canReadRecord(actor, task, taskConfig.defaultPermissions?.rowVisibilityRule),
    )
  }

  async get(actor: Actor, id: string): Promise<TaskRecord> {
    const task = await this.repo.get(id)
    if (!task) throw new HttpError(404, 'Task not found')
    if (!canReadRecord(actor, task, taskConfig.defaultPermissions?.rowVisibilityRule)) {
      throw new HttpError(403, 'Forbidden')
    }
    return task
  }

  async create(actor: Actor, input: unknown): Promise<TaskRecord> {
    const fields = taskConfig.validation.parse(input) as TaskInput
    const now = new Date().toISOString()
    const record: TaskRecord = {
      id: generateId(),
      createdAt: now,
      updatedAt: now,
      teamId: actor.teamId ?? null,
      ...fields,
    }
    return this.repo.insert(record)
  }

  async update(actor: Actor, id: string, patch: unknown): Promise<TaskRecord> {
    const existing = await this.get(actor, id)
    if (!canEditRecord(actor, existing, taskConfig.defaultPermissions?.recordStateLock)) {
      throw new HttpError(409, 'Task is locked in its current state')
    }
    const fields = taskConfig.validation.partial().parse(patch)
    const updated = await this.repo.update(id, fields)
    if (!updated) throw new HttpError(404, 'Task not found')
    return updated
  }

  async remove(actor: Actor, id: string): Promise<void> {
    const existing = await this.get(actor, id)
    if (!canEditRecord(actor, existing, taskConfig.defaultPermissions?.recordStateLock)) {
      throw new HttpError(409, 'Task is locked in its current state')
    }
    await this.repo.softDelete(id)
  }
}
