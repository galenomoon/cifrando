import { Capacitor } from '@capacitor/core'
import { isDesktopShell } from '../../utils/is-desktop-shell'
import type { AppUpdate } from './app-update'

export function canUpdateInsideApp() {
  return Capacitor.isNativePlatform() || isDesktopShell()
}

export async function checkForAppUpdate(): Promise<AppUpdate | null> {
  if (isDesktopShell()) return (await import('./check-desktop-update')).checkDesktopUpdate()
  return (await import('./check-android-update')).checkAndroidUpdate()
}
