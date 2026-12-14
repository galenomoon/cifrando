import { canEditSetlist, stripImportedContent } from '@cifrando/core'
import type { SyncChanges } from '@cifrando/core'
import { database } from '../database/cifrando-database'

export async function collectLocalChanges(): Promise<SyncChanges> {
  const [songs, preferences, songNotes, setlists, setlistItems, deletions, songIds, sharedSongIds, allSetlists] = await Promise.all([
    database.songs.where('dirty').equals(1).toArray(),
    database.preferences.where('dirty').equals(1).toArray(),
    database.songNotes.where('dirty').equals(1).toArray(),
    database.setlists.where('dirty').equals(1).toArray(),
    database.setlistItems.where('dirty').equals(1).toArray(),
    database.deletions.toArray(),
    database.songs.toCollection().primaryKeys(),
    database.sharedSongs.toCollection().primaryKeys(),
    database.setlists.toArray(),
  ])
  const knownSongIds = new Set<string>([...songIds, ...sharedSongIds])
  const editableSetlistIds = new Set(allSetlists.filter(setlist => canEditSetlist(setlist.role)).map(setlist => setlist.id))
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
        isPublic: song.visibility === 'public',
        visibility: song.visibility,
        mediaLinks: song.mediaLinks,
        savedAt: song.savedAt,
        updatedAt: song.updatedAt,
      }),
    ),
    preferences: preferences
      .filter(preference => knownSongIds.has(preference.songId))
      .map(({ dirty: _dirty, ...preference }) => preference),
    songNotes: songNotes.filter(note => knownSongIds.has(note.songId)).map(({ dirty: _dirty, ...note }) => note),
    setlists: setlists.filter(setlist => editableSetlistIds.has(setlist.id)).map(({ dirty: _dirty, ...setlist }) => setlist),
    setlistItems: setlistItems.filter(item => editableSetlistIds.has(item.setlistId)).map(({ dirty: _dirty, ...item }) => item),
    setlistSongs: [],
    deletions,
  }
}
