import { useSyncExternalStore } from 'react'
import { readThemePreference, subscribeToThemePreference } from '../stores/theme-preference-store'

export function useThemePreference() {
  return useSyncExternalStore(subscribeToThemePreference, readThemePreference)
}
