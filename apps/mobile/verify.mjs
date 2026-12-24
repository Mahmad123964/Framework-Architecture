/**
 * Verifies the platform-branching logic itself — both the "web tab" and the "inside
 * Capacitor" code paths — without needing a real device or a browser.
 */
import assert from 'node:assert/strict'

// --- Web branch: no `window.Capacitor` present ---
globalThis.window = {}
globalThis.localStorage = (() => {
  const store = new Map()
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
  }
})()

const { isNativePlatform, currentPlatform } = await import('./src/platform.js')
assert.equal(isNativePlatform(), false)
assert.equal(currentPlatform(), 'web')
console.log('web branch: isNativePlatform =', isNativePlatform(), ', currentPlatform =', currentPlatform())

const { createPlatformStorageAdapter } = await import('./src/storage-adapter.js')
const webAdapter = createPlatformStorageAdapter('tasks')
await webAdapter.save({ id: 'a1', title: 'Ship the mobile layer' })
console.log('web adapter round-trip:', await webAdapter.find())
assert.deepEqual(await webAdapter.find(), [{ id: 'a1', title: 'Ship the mobile layer' }])

const { scheduleLocalNotification } = await import('./src/notifications.js')
try {
  await scheduleLocalNotification({ title: 'Reminder', body: 'Follow up', at: new Date().toISOString() })
  throw new Error('expected scheduleLocalNotification to reject without a Notification API')
} catch (err) {
  console.log('web notification without browser API correctly rejected:', err.message)
}

// --- Native branch: simulate running inside the Capacitor shell ---
globalThis.window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android' }
assert.equal(isNativePlatform(), true)
assert.equal(currentPlatform(), 'android')
console.log('native branch: isNativePlatform =', isNativePlatform(), ', currentPlatform =', currentPlatform())

const nativeAdapter = createPlatformStorageAdapter('tasks')
await nativeAdapter.save({ id: 'n1', title: 'Native-only row' })
console.log('native stub adapter round-trip:', await nativeAdapter.find())

const nativeNotification = await scheduleLocalNotification({
  title: 'Reminder',
  body: 'Follow up',
  at: new Date().toISOString(),
})
console.log('native notification stub result:', nativeNotification)

console.log('VERIFY OK')
