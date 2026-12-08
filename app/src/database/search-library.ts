import { normalizeSearchText } from '@cifrando/core'
import { database } from './cifrando-database'

export async function searchLibrary(query: string) {
  const normalizedQuery = normalizeSearchText(query.trim())
  if (!normalizedQuery) return []
  const songs = await database.songs.orderBy('title').toArray()
  return songs.filter(song => normalizeSearchText(`${song.title} ${song.artist} ${song.content}`).includes(normalizedQuery))
}

export async function listSavedSourceUrls() {
  const songs = await database.songs.toArray()
  return new Set(songs.map(song => song.sourceUrl))
}
