import { test as base, expect, type TestInfo, type Page, type BrowserContext } from '@playwright/test'
import { extendGoto } from './goto.fixture'
import { extendConsoleErrors, type ConsoleRecorder, assertNoConsoleIssues } from './console-errors.fixture'
import { prepareAppContext } from './appPage'

type CustomTestFixtures = {
  consoleRecorder: ConsoleRecorder
  consoleGate: void
  goto: (path?: string) => Promise<void>
  seedFile: string
}

/**
 * The project's one test object. Every spec imports `test`/`expect` from here, never from
 * `@playwright/test` directly, so seeding and the console gate apply uniformly.
 */
export const test = base.extend<CustomTestFixtures>({
  // `test.use({ seedFile: '...' })` in a spec file selects its seed data.
  seedFile: ['', { option: true }],

  context: async ({ context, seedFile }, use) => {
    await prepareAppContext(context, seedFile)
    await use(context)
  },

  ...extendGoto(),
  ...extendConsoleErrors(),

  // Auto fixture: runs for every test with no spec needing to request it.
  consoleGate: [consoleGate, { auto: true }],
})

async function consoleGate(
  { consoleRecorder }: { consoleRecorder: ConsoleRecorder; page: Page; context: BrowserContext },
  use: () => Promise<void>,
  testInfo: TestInfo,
): Promise<void> {
  consoleRecorder.start()
  await use()
  if (testInfo.status !== testInfo.expectedStatus) return
  assertNoConsoleIssues(consoleRecorder.collectNew(), testInfo.title)
}

export { expect }
