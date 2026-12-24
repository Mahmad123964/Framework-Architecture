import type { BrowserContext } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Seed the app's storage before it ever loads a page, so the first navigation already has data.
 * Resolution is pinned inside `testfiles/`: a leading `../` in `seedFile` can never escape it.
 */
export async function seedStorage(context: BrowserContext, seedFile: string): Promise<void> {
  const rel = path.normalize(seedFile).replace(/^(\.\.(\/|\\|$))+/, '')
  const seedPath = path.resolve(__dirname, '../testfiles', rel)
  const data = JSON.parse(fs.readFileSync(seedPath, 'utf-8'))

  await context.addInitScript((items) => {
    window.localStorage.setItem('items', JSON.stringify(items))
  }, data)
}
