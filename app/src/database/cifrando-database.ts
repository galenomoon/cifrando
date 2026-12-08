import Dexie from 'dexie'
import type { EntityTable, Table } from 'dexie'
import type { LibrarySong } from './library-song'
import type { MetaEntry } from './meta-entry'
import type { PendingDeletion } from './pending-deletion'
import type { Setlist, SetlistItem } from './setlist'
import type { SongPreference } from './song-preference'
import type { SongVersion } from './song-version'

export type CifrandoDatabase = Dexie & {
  songs: EntityTable<LibrarySong, 'id'>
  preferences: EntityTable<SongPreference, 'songId'>
  setlists: EntityTable<Setlist, 'id'>
  setlistItems: EntityTable<SetlistItem, 'id'>
  deletions: Table<PendingDeletion, [string, string]>
  meta: EntityTable<MetaEntry, 'key'>
  songVersions: EntityTable<SongVersion, 'id'>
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
  database
    .version(3)
    .stores({
      songs: 'id, &sourceUrl, title, savedAt, dirty, needsContent',
      preferences: 'songId, dirty',
      setlists: 'id, updatedAt, dirty',
      setlistItems: 'id, setlistId, songId, [setlistId+position], dirty',
      deletions: '[entity+id]',
      meta: 'key',
    })
    .upgrade(async transaction => {
      const now = Date.now()
      await transaction.table('songs').toCollection().modify(song => {
        song.dirty = 1
        song.updatedAt = song.updatedAt ?? now
        song.forkOfId = song.forkOfId ?? null
        song.needsContent = 0
      })
      for (const tableName of ['preferences', 'setlists', 'setlistItems']) {
        await transaction.table(tableName).toCollection().modify(record => {
          record.dirty = 1
          record.updatedAt = record.updatedAt ?? now
        })
      }
    })
  database
    .version(4)
    .stores({ songVersions: '++id, songId, createdAt' })
    .upgrade(transaction =>
      transaction.table('songs').toCollection().modify(song => {
        song.isPublic = song.isPublic ?? false
      }),
    )
  return database
}

export const database = createCifrandoDatabase()
