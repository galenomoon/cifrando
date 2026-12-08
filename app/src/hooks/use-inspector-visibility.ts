import { useSyncExternalStore } from 'react'
import { readInspectorVisibility, subscribeToInspectorVisibility } from '../stores/inspector-visibility-store'

export function useInspectorVisibility() {
  return useSyncExternalStore(subscribeToInspectorVisibility, readInspectorVisibility)
}
