import Dexie from 'dexie'
import type { EntityTable } from 'dexie'
import type { LibrarySong } from './library-song'
import type { SongPreference } from './song-preference'

export type CifrandoDatabase = Dexie & {
  songs: EntityTable<LibrarySong, 'id'>
  preferences: EntityTable<SongPreference, 'songId'>
}

export function createCifrandoDatabase(name = 'cifrando'): CifrandoDatabase {
  const database = new Dexie(name) as CifrandoDatabase
  database.version(1).stores({
    songs: 'id, &sourceUrl, title, savedAt',
    preferences: 'songId',
  })
  return database
}

export const database = createCifrandoDatabase()
