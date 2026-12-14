import { database } from './cifrando-database'
import type { HistoryEntry } from './history-entry'

const HISTORY_LIMIT = 300

export async function recordHistoryEntry(entry: Omit<HistoryEntry, 'openedAt'>) {
  await database.history.put({ ...entry, openedAt: Date.now() })
  const overflowKeys = await database.history.orderBy('openedAt').reverse().offset(HISTORY_LIMIT).primaryKeys()
  if (overflowKeys.length === 0) return
  await database.history.bulkDelete(overflowKeys)
}

export async function listHistory(limit = HISTORY_LIMIT) {
  const entries = await database.history.orderBy('openedAt').reverse().limit(limit * 2).toArray()
  const songs = await database.songs.toArray()
  const savedSourceUrls = new Set(songs.map(song => song.sourceUrl).filter(Boolean))
  const savedSongIds = new Set([...songs.map(song => song.id), ...((await database.sharedSongs.toCollection().primaryKeys()) as string[])])
  return entries.filter(entry => (entry.kind === 'cifra-club' ? !savedSourceUrls.has(entry.sourceUrl) : savedSongIds.has(entry.key))).slice(0, limit)
}

export function clearHistory() {
  return database.history.clear()
}
