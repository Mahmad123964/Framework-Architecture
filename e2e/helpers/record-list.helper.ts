import type { Page } from '@playwright/test'

/** Wait for an entity's list body to be present after navigating to it. */
export async function waitForRecordList(page: Page, entity: string): Promise<void> {
  await page.getByTestId(`${entity}-list`).waitFor({ state: 'visible' })
}

/** Scroll a specific row into view before asserting on or clicking it. */
export async function scrollRowIntoView(page: Page, entity: string, id: string): Promise<void> {
  await page.getByTestId(`${entity}-list-row-${id}-name`).scrollIntoViewIfNeeded()
}
