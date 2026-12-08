import Dexie from 'dexie'
import type { EntityTable } from 'dexie'
import type { LibrarySong } from './library-song'
import type { Setlist, SetlistItem } from './setlist'
import type { SongPreference } from './song-preference'

export type CifrandoDatabase = Dexie & {
  songs: EntityTable<LibrarySong, 'id'>
  preferences: EntityTable<SongPreference, 'songId'>
  setlists: EntityTable<Setlist, 'id'>
  setlistItems: EntityTable<SetlistItem, 'id'>
}

export function createCifrandoDatabase(name = 'cifrando'): CifrandoDatabase {
  const database = new Dexie(name) as CifrandoDatabase
  database.version(1).stores({
    songs: 'id, &sourceUrl, title, savedAt',
    preferences: 'songId',
  })
  database.version(2).stores({
    setlists: 'id, updatedAt',
    setlistItems: 'id, setlistId, songId, [setlistId+position]',
  })
  return database
}

export const database = createCifrandoDatabase()
