import { useSyncExternalStore } from 'react'
import { readFloatingWindow, subscribeToFloatingWindow } from '../stores/floating-window-store'

export function useFloatingWindow() {
  return useSyncExternalStore(subscribeToFloatingWindow, readFloatingWindow)
}
