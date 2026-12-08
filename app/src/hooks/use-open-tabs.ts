import { useSyncExternalStore } from 'react'
import { readOpenTabs, subscribeToOpenTabs } from '../stores/open-tabs-store'

export function useOpenTabs() {
  return useSyncExternalStore(subscribeToOpenTabs, readOpenTabs)
}
