import { useLiveQuery } from 'dexie-react-hooks'
import { useSyncExternalStore } from 'react'
import { countPendingChanges } from '../database/meta-repository'
import { readSyncStatus, subscribeToSyncStatus } from '../sync/sync-status-store'

export function useSyncStatus() {
  const status = useSyncExternalStore(subscribeToSyncStatus, readSyncStatus)
  const pendingCount = useLiveQuery(countPendingChanges, [], 0)
  return { ...status, pendingCount }
}
