/**
 * `apps/mobile` wraps `apps/web`'s SPA in Capacitor's native shell instead of being a
 * separate app — the Android/iOS projects that command generates (`npx cap add android
 * ios`) are machine-generated Gradle/Xcode scaffolding with no hand-written logic in
 * the original either, so this layer isn't about faking that output. What IS this
 * layer's architecture is everything web code needs to branch on "am I running inside
 * the native shell or a browser tab" — this file, plus the adapter/notification
 * modules next to it that act on the answer.
 *
 * `window.Capacitor` is injected by the native runtime at launch; it's simply absent
 * in a browser tab, which is what the fallback below is for. In a real build this
 * import is `import { Capacitor } from '@capacitor/core'` instead of reading the
 * global directly — same question, real plugin.
 */
export function isNativePlatform() {
  return typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.())
}

export function currentPlatform() {
  if (!isNativePlatform()) return 'web'
  return window.Capacitor.getPlatform() // 'ios' | 'android'
}
