import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import { movePreference } from './preferences-repository'

export type ImportedSongInput = Pick<LibrarySong, 'sourceUrl' | 'title' | 'artist' | 'originalKey' | 'content'>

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
  const now = Date.now()
  const song: LibrarySong = { ...input, id: crypto.randomUUID(), origin: 'import', savedAt: now, updatedAt: now }
  await database.transaction('rw', database.songs, database.preferences, async () => {
    await database.songs.add(song)
    await movePreference(input.sourceUrl, song.id)
  })
  return song
}

export function deleteSong(songId: string) {
  return database.transaction('rw', database.songs, database.preferences, database.setlistItems, async () => {
    await database.songs.delete(songId)
    await database.preferences.delete(songId)
    await database.setlistItems.where('songId').equals(songId).delete()
  })
}
