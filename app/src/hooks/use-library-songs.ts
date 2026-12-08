import { transposeKey } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { database } from '../database/cifrando-database'
import type { LibrarySong } from '../database/library-song'

export type LibrarySongWithKey = LibrarySong & {
  playingKey: string
  isTransposed: boolean
}

async function listLibrarySongsWithPlayingKey(): Promise<LibrarySongWithKey[]> {
  const [songs, preferences] = await Promise.all([database.songs.orderBy('title').toArray(), database.preferences.toArray()])
  const transposeOffsetBySongId = new Map(preferences.map(preference => [preference.songId, preference.transposeOffset]))
  return songs.map(song => {
    const transposeOffset = transposeOffsetBySongId.get(song.id) ?? 0
    return { ...song, playingKey: transposeKey(song.originalKey, transposeOffset), isTransposed: transposeOffset !== 0 }
  })
}

export function useLibrarySongs() {
  return useLiveQuery(listLibrarySongsWithPlayingKey, [])
}
