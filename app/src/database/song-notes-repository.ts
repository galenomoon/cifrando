import { readMonotonicTime } from '../utils/read-monotonic-time'
import { database } from './cifrando-database'

export function findSongNote(songId: string) {
  return database.songNotes.get(songId)
}

export async function saveSongNote(songId: string, content: string) {
  const current = await database.songNotes.get(songId)
  if (current?.content === content) return
  await database.songNotes.put({ songId, content, updatedAt: readMonotonicTime(), dirty: 1 })
}
