import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import { readPreference, updatePreference } from '../database/preferences-repository'
import type { PreferenceChanges } from '../database/preferences-repository'

export function useSongPreference(preferenceKey: string) {
  const preference = useLiveQuery(() => readPreference(preferenceKey), [preferenceKey])
  const changePreference = useCallback(
    (changes: PreferenceChanges) => updatePreference(preferenceKey, changes),
    [preferenceKey],
  )
  return { preference, changePreference }
}
