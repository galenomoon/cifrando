import { createPersistedToggle } from './create-persisted-toggle'

const inspectorVisibility = createPersistedToggle('cifrando:inspector-visible', true)

export const readInspectorVisibility = inspectorVisibility.read
export const toggleInspectorVisibility = inspectorVisibility.toggle
export const subscribeToInspectorVisibility = inspectorVisibility.subscribe
