import type { Page, ConsoleMessage } from '@playwright/test'

export type ConsoleRecorder = {
  start: () => void
  collectNew: () => ConsoleMessage[]
}

type ConsoleErrorsFixtures = {
  consoleRecorder: ConsoleRecorder
}

/** Record console messages from `page` so a test can assert none were errors/warnings. */
export function extendConsoleErrors() {
  return {
    consoleRecorder: async (
      { page }: { page: Page },
      use: (recorder: ConsoleRecorder) => Promise<void>,
    ) => {
      const messages: ConsoleMessage[] = []
      let cursor = 0
      page.on('console', (msg) => messages.push(msg))

      const recorder: ConsoleRecorder = {
        start: () => {
          cursor = messages.length
        },
        collectNew: () => messages.slice(cursor),
      }
      await use(recorder)
    },
  }
}

/** Fail the test with a readable message if any recorded message is an error or warning. */
export function assertNoConsoleIssues(messages: ConsoleMessage[], testTitle: string): void {
  const issues = messages.filter((m) => m.type() === 'error' || m.type() === 'warning')
  if (issues.length === 0) return
  const lines = issues.map((m) => `[${m.type()}] ${m.text()}`)
  throw new Error([`Console issues detected after test "${testTitle}":`, ...lines].join('\n'))
}
