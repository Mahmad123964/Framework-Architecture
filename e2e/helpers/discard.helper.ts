import { expect, type Page } from '@playwright/test'

/** Assert the form view has closed and the list view is back on screen. */
export async function expectFormClosed(page: Page): Promise<void> {
  await expect(page.locator('#item-form-view')).toBeHidden()
  await expect(page.locator('#item-list-view')).toBeVisible()
}
