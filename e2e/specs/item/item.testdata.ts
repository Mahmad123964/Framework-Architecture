import type { ScenarioFormData } from '../../types/scenarios.types'

export interface ItemFormData extends ScenarioFormData {
  name: string
  description?: string
}

/** Factory for unique item data, so parallel tests never collide on name. */
export const createItemData = (overrides?: Partial<ItemFormData>): ItemFormData => {
  const uniqueId = Math.random().toString(36).slice(2, 8)
  return {
    name: `Test Item ${uniqueId}`,
    description: 'Created by an E2E test',
    ...overrides,
  }
}

/** Ids/fields of the rows baked into `testfiles/item.seed.json`. */
export const seededItems = {
  widget: { id: 'seed-001', name: 'Sample Widget' },
  gadget: { id: 'seed-002', name: 'Sample Gadget' },
}
