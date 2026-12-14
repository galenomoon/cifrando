import { readMonotonicTime } from '../utils/read-monotonic-time'
import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import { movePreference } from './preferences-repository'
import { recordDeletions } from './record-deletions'

export type ImportedSongInput = Pick<LibrarySong, 'title' | 'artist' | 'originalKey' | 'content'> & { sourceUrl: string }

export function findSongById(songId: string) {
  return database.songs.get(songId)
}

export function findSongBySourceUrl(sourceUrl: string) {
  return database.songs.where('sourceUrl').equals(sourceUrl).first()
}

export function listSongsByTitle() {
  return database.songs.orderBy('title').toArray()
}

export async function saveImportedSong(input: ImportedSongInput): Promise<LibrarySong> {
  const existingSong = await findSongBySourceUrl(input.sourceUrl)
  if (existingSong) return existingSong
  const now = readMonotonicTime()
  const song: LibrarySong = { ...input, id: crypto.randomUUID(), origin: 'import', forkOfId: null, visibility: 'private', mediaLinks: [], authorUsername: null, needsContent: 0, savedAt: now, updatedAt: now, dirty: 1 }
  await database.transaction('rw', database.songs, database.preferences, async () => {
    await database.songs.add(song)
    await movePreference(input.sourceUrl, song.id)
  })
  return song
}

export function deleteSong(songId: string) {
  return database.transaction('rw', [database.songs, database.preferences, database.songNotes, database.setlistItems, database.deletions], async () => {
    const removedItemIds = (await database.setlistItems.where('songId').equals(songId).primaryKeys()) as string[]
    await database.songs.delete(songId)
    await database.preferences.delete(songId)
    await database.songNotes.delete(songId)
    await database.setlistItems.bulkDelete(removedItemIds)
    await recordDeletions('song', [songId])
    await recordDeletions('preference', [songId])
    await recordDeletions('setlistItem', removedItemIds)
  })
}
