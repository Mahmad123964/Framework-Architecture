/**
 * Walks through the scenario this layer exists for: two devices edit the same row while
 * both are offline, then both come back online. Run with: `npx tsx examples/two-device-sync.ts`
 */
import { createSyncServer } from '../src/server'
import { createSyncEngine } from '../src/engine'

const server = createSyncServer()
const deviceA = createSyncEngine('task', server)
const deviceB = createSyncEngine('task', server)

// Device A creates a task and syncs it — device B pulls it down.
deviceA.captureUpsert({ id: 'task-1', title: 'Draft the proposal', status: 'open' })
await deviceA.push()
await deviceB.pull()
console.log('B sees after first sync:', deviceB.local.get('task-1'))

// Both devices go offline and each edits the SAME row independently.
deviceA.captureUpsert({ id: 'task-1', title: 'Draft the proposal', status: 'in_progress' })
deviceB.captureUpsert({ id: 'task-1', title: 'Draft the proposal (rewrite)', status: 'open' })

// A reconnects first — its push is based on the version both devices last saw, so it lands clean.
const pushA = await deviceA.push()
console.log('A push result:', pushA)

// B reconnects next — its baseVersion is now stale (A already moved the row on), so the
// server reports a conflict instead of silently overwriting A's edit.
const pushB = await deviceB.push()
console.log('B push result (conflict expected):', pushB)
console.log('B local row after reconciling the conflict:', deviceB.local.get('task-1'))

// B pulls to confirm convergence: both devices now agree with the server.
await deviceB.pull()
await deviceA.pull()
console.log('A final:', deviceA.local.get('task-1'))
console.log('B final:', deviceB.local.get('task-1'))
console.log(
  'Converged:',
  JSON.stringify(deviceA.local.get('task-1')) === JSON.stringify(deviceB.local.get('task-1')),
)
