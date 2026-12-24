import { z } from 'zod'

/**
 * Fields every record carries regardless of entity. A concrete entity schema
 * extends this rather than redeclaring bookkeeping fields, so a change here
 * (e.g. adding a new audit column) reaches every entity at once.
 */
export const baseRecordSchema = z.object({
  id: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deletedAt: z.string().datetime().nullable().optional(),
})

export type BaseRecord = z.infer<typeof baseRecordSchema>
