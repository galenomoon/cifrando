import { createPersistedToggle } from './create-persisted-toggle'

const sidebarVisibility = createPersistedToggle('cifrando:sidebar-visible', true)

export const readSidebarVisibility = sidebarVisibility.read
export const toggleSidebarVisibility = sidebarVisibility.toggle
export const subscribeToSidebarVisibility = sidebarVisibility.subscribe
