import type { Page } from '@playwright/test'

/** Extract the first capture group from the current URL, e.g. a record id. */
export function extractFromUrl(page: Page, pattern: RegExp): string | undefined {
  const match = page.url().match(pattern)
  return match?.[1]
}
