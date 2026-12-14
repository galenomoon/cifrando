import { useLiveQuery } from 'dexie-react-hooks'
import { listSyncQueue } from '../sync/list-sync-queue'

export function useSyncQueue() {
  return useLiveQuery(listSyncQueue, [], [])
}
