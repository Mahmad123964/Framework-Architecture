import type { Page } from '@playwright/test'
import { waitForAppReady } from '../helpers/app-ready.helper'

type GotoFixture = {
  goto: (path?: string) => Promise<void>
}

/** A `goto` fixture that always waits for the app to finish booting, never `networkidle`. */
export function extendGoto() {
  return {
    goto: async ({ page }: { page: Page }, use: (fn: GotoFixture['goto']) => Promise<void>) => {
      const goto = async (path = '/') => {
        await page.goto(path)
        await waitForAppReady(page)
      }
      await use(goto)
    },
  }
}
