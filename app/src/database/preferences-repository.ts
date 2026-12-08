import { DEFAULT_PREFERENCE } from '../constants/default-preference'
import { database } from './cifrando-database'
import type { SongPreference } from './song-preference'

export type PreferenceChanges = Partial<Omit<SongPreference, 'songId'>>

export async function readPreference(songId: string): Promise<SongPreference> {
  const storedPreference = await database.preferences.get(songId)
  return { ...DEFAULT_PREFERENCE, ...storedPreference, songId }
}

export async function updatePreference(songId: string, changes: PreferenceChanges) {
  const currentPreference = await readPreference(songId)
  await database.preferences.put({ ...currentPreference, ...changes })
}

export async function movePreference(fromKey: string, toKey: string) {
  const storedPreference = await database.preferences.get(fromKey)
  if (!storedPreference) return
  await database.preferences.put({ ...storedPreference, songId: toKey })
  await database.preferences.delete(fromKey)
}
