import { useSyncExternalStore } from 'react'
import { readSidebarVisibility, subscribeToSidebarVisibility } from '../stores/sidebar-visibility-store'

export function useSidebarVisibility() {
  return useSyncExternalStore(subscribeToSidebarVisibility, readSidebarVisibility)
}
