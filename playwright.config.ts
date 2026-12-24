import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright E2E configuration.
 * @see https://playwright.dev/docs/test-configuration
 */

const PORT = process.env.PORT || '4173'
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`
const includeHtmlReporter = process.env.PLAYWRIGHT_CI_HTML_REPORT === '1'

export default defineConfig({
  testDir: './e2e',
  testMatch: ['**/specs/**/*.spec.ts'],

  // Keep this generous enough for your app's boot + first paint; tune per project.
  timeout: 30_000,
  expect: { timeout: 10_000 },

  // Each test gets its own browser context and its own copy of its seed data
  // (see fixtures/test.fixture.ts), so tests never share state and can run
  // fully in parallel, with the test (not the file) as the unit of parallelism.
  fullyParallel: true,

  // Fail the build on CI if `test.only` was left in by accident.
  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  // Stop a CI shard at its first fully-failed (all retries exhausted) test,
  // instead of grinding through the rest of that shard after the build is
  // already known broken. Locally, run everything (0 = no limit).
  maxFailures: process.env.CI ? 1 : 0,

  reporter: [
    ['list'],
    ['./e2e/reporters/console-summary-reporter.ts'],
    ...(process.env.CI ? [['github'] as const, ['blob'] as const] : []),
    ...(includeHtmlReporter ? [['html'] as const] : []),
  ],

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 10_000,
    testIdAttribute: 'data-testid',
    locale: 'en-US',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
      testMatch: '**/*-mobile.spec.ts',
    },
  ],

  // Starts the demo app under test. Point `command` at your own app's
  // build/serve step and this block carries over unchanged.
  webServer: {
    command: 'node scripts/serve-app.js',
    url: BASE_URL,
    env: { PORT },
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
})
