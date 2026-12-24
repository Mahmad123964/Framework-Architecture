import type { ZodObject, ZodRawShape } from 'zod'
import type { Translate } from '../i18n'
import type { EntityPermissionDefaults } from '../permissions/types'

/**
 * The declarative description of an entity, shared by every layer that needs to know
 * about it (API validation, UI forms/lists, sync, permissions). An entity exists once
 * it has one of these — a new field here reaches every layer that reads `EntityConfig`,
 * instead of being wired into each layer by hand.
 */
export type EntityConfig<TShape extends ZodRawShape = ZodRawShape> = {
  /** Lowercase, singular, used in routes/testids/storage keys, e.g. "task". */
  entity: string
  translateLabel: Translate
  translatePlural: Translate
  icon: string
  /** Zod schema for this entity's own fields (beyond the base id/timestamps). */
  validation: ZodObject<TShape>
  /** Fields a search box matches against. */
  searchKeys?: string[]
  /** Deleting this entity marks `deletedAt` instead of removing the row. */
  softDelete?: boolean
  /** Can never be hidden/disabled by a tenant — the app structurally depends on it. */
  alwaysOn?: boolean
  defaultPermissions?: EntityPermissionDefaults
}

/** Narrow helper so a config literal still gets full inference for its own shape. */
export function defineEntity<TShape extends ZodRawShape>(
  config: EntityConfig<TShape>,
): EntityConfig<TShape> {
  return config
}

export function isSoftDelete(config: Pick<EntityConfig, 'softDelete'>): boolean {
  return config.softDelete !== false
}
