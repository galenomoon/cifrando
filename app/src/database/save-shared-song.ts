import { readMonotonicTime } from '../utils/read-monotonic-time'
import { database } from './cifrando-database'
import type { LibrarySong } from './library-song'
import { saveImportedSong } from './songs-repository'

export async function saveSharedSongToLibrary(sharedSong: LibrarySong): Promise<LibrarySong> {
  if (sharedSong.origin === 'import' && sharedSong.sourceUrl) {
    return saveImportedSong({ sourceUrl: sharedSong.sourceUrl, title: sharedSong.title, artist: sharedSong.artist, originalKey: sharedSong.originalKey, content: sharedSong.content })
  }
  const now = readMonotonicTime()
  const copy: LibrarySong = { ...sharedSong, id: crypto.randomUUID(), origin: 'fork', forkOfId: sharedSong.id, visibility: 'private', authorUsername: null, savedAt: now, updatedAt: now, dirty: 1 }
  await database.songs.add(copy)
  return copy
}
