import type { BrowserContext } from '@playwright/test'
import { seedStorage } from './seeding.fixture'

/**
 * The browser context the app runs in for a test: seeded data in place before the first
 * navigation. Centralized here so every fixture (and any future runner, e.g. a usability
 * script) sets the app up identically.
 */
export async function prepareAppContext(context: BrowserContext, seedFile: string): Promise<void> {
  if (seedFile) await seedStorage(context, seedFile)
}
