import { createPersistedToggle } from './create-persisted-toggle'

const sheetSuggestions = createPersistedToggle('cifrando:sheet-suggestions', true)

export const readSheetSuggestions = sheetSuggestions.read
export const toggleSheetSuggestions = sheetSuggestions.toggle
export const subscribeToSheetSuggestions = sheetSuggestions.subscribe
