import { sortLibrarySongs } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { database } from '../database/cifrando-database'
import { readLibrarySortMode } from '../database/meta-repository'

async function listSortedLibrarySongs() {
  const [songs, sortMode] = await Promise.all([database.songs.toArray(), readLibrarySortMode()])
  return sortLibrarySongs(songs, sortMode)
}

export function useLibrarySongs() {
  return useLiveQuery(listSortedLibrarySongs, [])
}
