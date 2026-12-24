import { isNativePlatform } from './platform.js'

/**
 * Schedules a local notification, picking the API the current platform actually has.
 * A real native build calls `@capacitor/local-notifications`'s `schedule()` instead of
 * the stub below — same call site, same return shape (`{ id }`), so a caller never
 * branches on platform itself.
 */
export async function scheduleLocalNotification({ title, body, at }) {
  if (isNativePlatform()) {
    return scheduleNative({ title, body, at })
  }
  return scheduleWeb({ title, body, at })
}

async function scheduleWeb({ title, body, at }) {
  if (typeof Notification === 'undefined') {
    throw new Error('Notifications are not supported in this browser')
  }
  if (Notification.permission === 'default') {
    await Notification.requestPermission()
  }
  if (Notification.permission !== 'granted') {
    throw new Error('Notification permission was not granted')
  }
  const delay = Math.max(0, new Date(at).getTime() - Date.now())
  const id = setTimeout(() => new Notification(title, { body }), delay)
  return { id }
}

/** Production equivalent: `LocalNotifications.schedule({ notifications: [...] })`. */
async function scheduleNative({ title, body, at }) {
  console.log(`[native stub] would schedule "${title}" (${body}) at ${at}`)
  return { id: Math.floor(Math.random() * 1_000_000) }
}
