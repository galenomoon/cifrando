import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { BROWSER_CHROME_COLOR_BY_SCHEME } from '../constants/theme-preferences'
import type { ColorScheme } from '../constants/theme-preferences'
import { readThemePreference, subscribeToThemePreference } from '../stores/theme-preference-store'
import { isDesktopShell } from '../utils/is-desktop-shell'

const LIGHT_SYSTEM_QUERY = '(prefers-color-scheme: light)'
const STATUS_BAR_STYLE_BY_SCHEME: Record<ColorScheme, Style> = { dark: Style.Dark, light: Style.Light }

function resolveColorScheme(): ColorScheme {
  const preference = readThemePreference()
  if (preference !== 'system') return preference
  return window.matchMedia?.(LIGHT_SYSTEM_QUERY).matches ? 'light' : 'dark'
}

function paintNativeStatusBar(scheme: ColorScheme) {
  if (!Capacitor.isNativePlatform()) return
  StatusBar.setStyle({ style: STATUS_BAR_STYLE_BY_SCHEME[scheme] }).catch(() => undefined)
  StatusBar.setBackgroundColor({ color: BROWSER_CHROME_COLOR_BY_SCHEME[scheme] }).catch(() => undefined)
}

async function paintDesktopWindow() {
  if (!isDesktopShell()) return
  const preference = readThemePreference()
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  await getCurrentWindow()
    .setTheme(preference === 'system' ? null : preference)
    .catch(() => undefined)
}

export function applyThemePreference() {
  const scheme = resolveColorScheme()
  document.documentElement.dataset.theme = readThemePreference()
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_CHROME_COLOR_BY_SCHEME[scheme])
  paintNativeStatusBar(scheme)
  return paintDesktopWindow()
}

export function startFollowingThemePreference() {
  applyThemePreference()
  subscribeToThemePreference(applyThemePreference)
  window.matchMedia?.(LIGHT_SYSTEM_QUERY).addEventListener('change', applyThemePreference)
}
