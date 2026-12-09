import { DEFAULT_LIBRARY_SORT_MODE } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { readLibrarySortMode } from '../database/meta-repository'

export function useLibrarySortMode() {
  return useLiveQuery(readLibrarySortMode, [], DEFAULT_LIBRARY_SORT_MODE)
}
