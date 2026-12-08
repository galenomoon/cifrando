import { useLiveQuery } from 'dexie-react-hooks'
import { listSetlistSummaries } from '../database/setlist-summary'

export function useSetlistSummaries() {
  return useLiveQuery(listSetlistSummaries, [])
}
