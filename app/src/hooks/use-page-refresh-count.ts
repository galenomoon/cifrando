import { useSyncExternalStore } from 'react'
import { readPageRefreshCount, subscribeToPageRefresh } from '../stores/page-refresh-store'

export function usePageRefreshCount() {
  return useSyncExternalStore(subscribeToPageRefresh, readPageRefreshCount)
}
