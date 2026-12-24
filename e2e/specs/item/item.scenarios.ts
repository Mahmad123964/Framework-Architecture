import type { Page } from '@playwright/test'
import { BaseScenarios } from '../../fixtures/base.scenarios'
import type { ItemFormData } from './item.testdata'

export class ItemScenarios extends BaseScenarios<ItemFormData> {
  constructor(page: Page) {
    super(page, {
      entity: 'item',
      urlPattern: /\/item\/([^/?#]+)/,
    })
  }

  async fillForm(data: ItemFormData): Promise<void> {
    await this.fillTextField('name', data.name)
    if (data.description) {
      await this.fillTextField('description', data.description)
    }
  }
}
