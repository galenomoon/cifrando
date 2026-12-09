import { Capacitor } from '@capacitor/core'
import { isDesktopShell } from './is-desktop-shell'
import { readAppVersion } from './read-app-version'

function describePlatform() {
  if (Capacitor.isNativePlatform()) return 'Android'
  if (isDesktopShell()) return 'Mac'
  return 'Web'
}

export function describeAppVersion() {
  return `Cifrando ${readAppVersion()} · ${describePlatform()}`
}
