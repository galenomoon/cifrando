import { Capacitor } from '@capacitor/core'
import { isDesktopShell } from './is-desktop-shell'

function describePlatform() {
  if (Capacitor.isNativePlatform()) return 'Android'
  if (isDesktopShell()) return 'Mac'
  return 'Web'
}

export function describeAppVersion() {
  return `Cifrando ${__APP_VERSION__} · ${describePlatform()}`
}
