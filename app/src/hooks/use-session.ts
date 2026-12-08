import { useLiveQuery } from 'dexie-react-hooks'
import { readSession } from '../database/meta-repository'

export function useSession() {
  return useLiveQuery(readSession, [])
}
