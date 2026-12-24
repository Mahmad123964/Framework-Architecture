import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter'

type Outcome = 'expected' | 'unexpected' | 'flaky' | 'skipped'

type TestRecord = {
  title: string
  location: string
  outcome: Outcome
  durationMs: number
}

/** Prints one end-of-run summary table instead of per-test noise. */
export default class ConsoleSummaryReporter implements Reporter {
  private records: TestRecord[] = []

  onTestEnd(test: TestCase, result: TestResult): void {
    this.records.push({
      title: test.title,
      location: `${test.location.file}:${test.location.line}`,
      outcome: result.status as Outcome,
      durationMs: result.duration,
    })
  }

  onEnd(result: FullResult): void {
    const passed = this.records.filter((r) => r.outcome === 'expected' || r.outcome === 'passed')
    const failed = this.records.filter((r) => r.outcome === 'unexpected' || r.outcome === 'failed')
    const skipped = this.records.filter((r) => r.outcome === 'skipped')

    console.log('\n--- Test Summary ---')
    console.log(`Status: ${result.status}`)
    console.log(`Passed: ${passed.length}  Failed: ${failed.length}  Skipped: ${skipped.length}`)
    for (const r of failed) {
      console.log(`  FAILED  ${r.title}  (${r.location})`)
    }
    console.log('---------------------\n')
  }
}
