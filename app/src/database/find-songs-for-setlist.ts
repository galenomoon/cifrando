import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'

export async function findSongsForSetlist(songIds: string[]): Promise<Map<string, LibrarySong>> {
  const uniqueIds = [...new Set(songIds)]
  const [librarySongs, sharedSongs] = await Promise.all([database.songs.bulkGet(uniqueIds), database.sharedSongs.bulkGet(uniqueIds)])
  const songsById = new Map<string, LibrarySong>()
  sharedSongs.forEach(song => song && songsById.set(song.id, song))
  librarySongs.forEach(song => song && songsById.set(song.id, song))
  return songsById
}

export async function findSongForSetlist(songId: string) {
  return (await findSongsForSetlist([songId])).get(songId)
}
