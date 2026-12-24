import type { Page } from '@playwright/test'

declare global {
  interface Window {
    /** Set by the app once its initial render/boot is done. */
    __appBooted?: boolean
  }
}

/**
 * Wait for the app to finish booting, instead of `networkidle` (which can hang forever behind
 * long-lived sockets, polling, or dev-server HMR connections that never go quiet).
 */
export async function waitForAppReady(page: Page): Promise<void> {
  await page.waitForFunction(() => window.__appBooted === true)
}
