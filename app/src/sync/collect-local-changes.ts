import { stripImportedContent } from '@cifrando/core'
import type { SyncChanges } from '@cifrando/core'
import { database } from '../database/cifrando-database'

export async function collectLocalChanges(): Promise<SyncChanges> {
  const [songs, preferences, setlists, setlistItems, deletions, songIds] = await Promise.all([
    database.songs.where('dirty').equals(1).toArray(),
    database.preferences.where('dirty').equals(1).toArray(),
    database.setlists.where('dirty').equals(1).toArray(),
    database.setlistItems.where('dirty').equals(1).toArray(),
    database.deletions.toArray(),
    database.songs.toCollection().primaryKeys(),
  ])
  const librarySongIds = new Set<string>(songIds)
  return {
    songs: songs.map(song =>
      stripImportedContent({
        id: song.id,
        origin: song.origin,
        sourceUrl: song.sourceUrl,
        title: song.title,
        artist: song.artist,
        originalKey: song.originalKey,
        content: song.content,
        forkOfId: song.forkOfId,
        isPublic: song.isPublic,
        savedAt: song.savedAt,
        updatedAt: song.updatedAt,
      }),
    ),
    preferences: preferences
      .filter(preference => librarySongIds.has(preference.songId))
      .map(({ dirty: _dirty, ...preference }) => preference),
    setlists: setlists.map(({ dirty: _dirty, ...setlist }) => setlist),
    setlistItems: setlistItems.map(({ dirty: _dirty, ...item }) => item),
    deletions,
  }
}
