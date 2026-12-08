import { readMonotonicTime } from '../utils/read-monotonic-time'
import { DEFAULT_PREFERENCE } from '../constants/default-preference'
import { database } from './cifrando-database'
import type { SongPreference } from './song-preference'

export type PreferenceChanges = Partial<Omit<SongPreference, 'songId' | 'updatedAt' | 'dirty'>>
export type PreferenceUpdate = PreferenceChanges | ((current: SongPreference) => PreferenceChanges)

export async function readPreference(songId: string): Promise<SongPreference> {
  const storedPreference = await database.preferences.get(songId)
  return { ...DEFAULT_PREFERENCE, updatedAt: 0, dirty: 0, ...storedPreference, songId }
}

function resolveChanges(update: PreferenceUpdate, current: SongPreference): PreferenceChanges {
  if (typeof update === 'function') return update(current)
  return update
}

export function updatePreference(songId: string, update: PreferenceUpdate) {
  return database.transaction('rw', database.preferences, async () => {
    const currentPreference = await readPreference(songId)
    await database.preferences.put({ ...currentPreference, ...resolveChanges(update, currentPreference), updatedAt: readMonotonicTime(), dirty: 1 })
  })
}

export async function movePreference(fromKey: string, toKey: string) {
  const storedPreference = await database.preferences.get(fromKey)
  if (!storedPreference) return
  await database.preferences.put({ ...storedPreference, songId: toKey, updatedAt: readMonotonicTime(), dirty: 1 })
  await database.preferences.delete(fromKey)
}
