import { z } from 'zod'
import { baseRecordSchema } from '../../base/base.schema'

export const taskOwnFieldsSchema = z.object({
  title: z.string().min(1).max(200),
  notes: z.string().max(2000).optional(),
  status: z.enum(['open', 'in_progress', 'done']).default('open'),
  assigneeId: z.string().nullable().optional(),
  teamId: z.string().nullable().optional(),
})

export const taskSchema = baseRecordSchema.merge(taskOwnFieldsSchema)

export type TaskRecord = z.infer<typeof taskSchema>
export type TaskInput = z.infer<typeof taskOwnFieldsSchema>
