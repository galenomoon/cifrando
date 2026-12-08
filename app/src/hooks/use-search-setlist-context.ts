import { useLiveQuery } from 'dexie-react-hooks'
import { useSearchParams } from 'react-router'
import { findSetlistById } from '../database/setlists-repository'

export const SETLIST_CONTEXT_PARAM = 'repertorio'

export function useSearchSetlistContext() {
  const [searchParams] = useSearchParams()
  const setlistId = searchParams.get(SETLIST_CONTEXT_PARAM)
  const setlist = useLiveQuery(async () => (setlistId ? ((await findSetlistById(setlistId)) ?? null) : null), [setlistId])
  return setlist ?? null
}
