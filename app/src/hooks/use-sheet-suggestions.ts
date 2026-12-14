import { useSyncExternalStore } from 'react'
import { readSheetSuggestions, subscribeToSheetSuggestions } from '../stores/sheet-suggestions-store'

export function useSheetSuggestions() {
  return useSyncExternalStore(subscribeToSheetSuggestions, readSheetSuggestions)
}
