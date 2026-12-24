import { expect, type Page, type Locator } from '@playwright/test'
import { waitForAppReady } from '../helpers/app-ready.helper'

/**
 * Plain Page Object for a non-entity page. Entity CRUD flows use `BaseScenarios` instead
 * (see fixtures/base.scenarios.ts) — Page Objects are reserved for pages that aren't a
 * create/edit/list/delete flow.
 */
export class HomePage {
  readonly page: Page
  readonly itemListView: Locator

  constructor(page: Page) {
    this.page = page
    this.itemListView = page.locator('#item-list-view')
  }

  async open(): Promise<void> {
    await this.page.goto('/')
  }

  async expectLoaded(): Promise<void> {
    await waitForAppReady(this.page)
    await expect(this.itemListView).toBeVisible()
  }
}
