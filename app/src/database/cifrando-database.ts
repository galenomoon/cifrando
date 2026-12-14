import Dexie from 'dexie'
import type { EntityTable, Table } from 'dexie'
import type { HistoryEntry } from './history-entry'
import type { LibrarySong } from './library-song'
import type { MetaEntry } from './meta-entry'
import type { PendingDeletion } from './pending-deletion'
import type { Setlist, SetlistItem } from './setlist'
import type { SongNote } from './song-note'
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
  sharedSongs: EntityTable<LibrarySong, 'id'>
  history: EntityTable<HistoryEntry, 'key'>
  songNotes: EntityTable<SongNote, 'songId'>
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
  database
    .version(5)
    .stores({ sharedSongs: 'id, needsContent' })
    .upgrade(async transaction => {
      await transaction.table('setlists').toCollection().modify(setlist => {
        setlist.role = setlist.role ?? 'owner'
        setlist.members = setlist.members ?? []
      })
      await transaction.table('setlistItems').toCollection().modify(item => {
        item.addedById = item.addedById ?? null
      })
    })
  database.version(6).stores({ history: 'key, openedAt', songNotes: 'songId, dirty' })
  database
    .version(7)
    .stores({})
    .upgrade(async transaction => {
      const now = Date.now()
      await transaction.table('preferences').toCollection().modify(preference => {
        if (preference.columns !== 'auto') return
        preference.columns = 'one'
        preference.updatedAt = Math.max(preference.updatedAt ?? 0, now)
        preference.dirty = 1
      })
    })
  database
    .version(8)
    .stores({})
    .upgrade(async transaction => {
      for (const tableName of ['songs', 'sharedSongs']) {
        await transaction.table(tableName).toCollection().modify(song => {
          song.mediaLinks = song.mediaLinks ?? []
        })
      }
    })
  database
    .version(9)
    .stores({})
    .upgrade(async transaction => {
      for (const tableName of ['songs', 'sharedSongs']) {
        await transaction.table(tableName).toCollection().modify(song => {
          song.visibility = song.visibility ?? (song.isPublic ? 'public' : 'private')
          delete song.isPublic
        })
      }
    })
  database
    .version(10)
    .stores({})
    .upgrade(async transaction => {
      for (const tableName of ['songs', 'sharedSongs']) {
        await transaction.table(tableName).toCollection().modify(song => {
          song.authorUsername = song.authorUsername ?? null
        })
      }
    })
  return database
}

export const database = createCifrandoDatabase()
