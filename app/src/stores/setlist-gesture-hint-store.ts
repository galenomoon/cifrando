import { createPersistedToggle } from './create-persisted-toggle'

const setlistGestureHintDismissal = createPersistedToggle('cifrando:setlist-gesture-hint-dismissed', false)

export const readSetlistGestureHintDismissed = setlistGestureHintDismissal.read
export const dismissSetlistGestureHint = setlistGestureHintDismissal.toggle
export const subscribeToSetlistGestureHintDismissal = setlistGestureHintDismissal.subscribe
