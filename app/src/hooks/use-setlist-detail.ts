import { useLiveQuery } from 'dexie-react-hooks'
import { readSetlistDetail } from '../database/setlist-detail'

export function useSetlistDetail(setlistId: string) {
  return useLiveQuery(() => readSetlistDetail(setlistId), [setlistId])
}
