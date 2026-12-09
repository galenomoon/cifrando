import { sortLibrarySongs, transposeKey } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { database } from '../database/cifrando-database'
import type { LibrarySong } from '../database/library-song'
import { readLibrarySortMode } from '../database/meta-repository'

export type LibrarySongWithKey = LibrarySong & {
  playingKey: string
  isTransposed: boolean
}

async function listLibrarySongsWithPlayingKey(): Promise<LibrarySongWithKey[]> {
  const [songs, preferences, sortMode] = await Promise.all([database.songs.toArray(), database.preferences.toArray(), readLibrarySortMode()])
  const transposeOffsetBySongId = new Map(preferences.map(preference => [preference.songId, preference.transposeOffset]))
  return sortLibrarySongs(songs, sortMode).map(song => {
    const transposeOffset = transposeOffsetBySongId.get(song.id) ?? 0
    return { ...song, playingKey: transposeKey(song.originalKey, transposeOffset), isTransposed: transposeOffset !== 0 }
  })
}

export function useLibrarySongs() {
  return useLiveQuery(listLibrarySongsWithPlayingKey, [])
}
