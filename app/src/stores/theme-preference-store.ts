import { THEME_PREFERENCES } from '../constants/theme-preferences'
import type { ThemePreference } from '../constants/theme-preferences'

const STORAGE_KEY = 'cifrando:theme'
const listeners = new Set<() => void>()

function readStoredPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return THEME_PREFERENCES.find(preference => preference === stored) ?? 'system'
  } catch {
    return 'system'
  }
}

let themePreference = readStoredPreference()

export function readThemePreference() {
  return themePreference
}

function storePreference(preference: ThemePreference) {
  try {
    localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    return
  }
}

export function changeThemePreference(nextPreference: ThemePreference) {
  themePreference = nextPreference
  storePreference(nextPreference)
  listeners.forEach(notify => notify())
}

export function subscribeToThemePreference(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
