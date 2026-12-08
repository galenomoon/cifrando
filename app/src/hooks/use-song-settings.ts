import { describePlayback, resolveShowTransposeOffset } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import type { ViewerSong } from '../components/song-viewer/viewer-song'
import { database } from '../database/cifrando-database'
import { shiftSetlistItemTranspose } from '../database/setlists-repository'
import { useSongPreference } from './use-song-preference'

export function useSongSettings(song: ViewerSong) {
  const { preference, changePreference } = useSongPreference(song.preferenceKey)
  const setlistItemId = song.setlistItemId
  const setlistItem = useLiveQuery(
    async () => (setlistItemId ? ((await database.setlistItems.get(setlistItemId)) ?? null) : null),
    [setlistItemId],
  )
  const songTransposeOffset = preference?.transposeOffset ?? 0
  const transposeOffset = resolveShowTransposeOffset(setlistItem?.transposeOverride ?? null, songTransposeOffset)
  const isShowKey = setlistItemId !== null

  const stepTranspose = useCallback(
    (semitones: number) => {
      if (setlistItemId) return shiftSetlistItemTranspose(setlistItemId, semitones, songTransposeOffset)
      return changePreference(current => ({ transposeOffset: current.transposeOffset + semitones }))
    },
    [setlistItemId, songTransposeOffset, changePreference],
  )

  if (!preference || setlistItem === undefined) return null
  return {
    preference,
    changePreference,
    transposeOffset,
    isShowKey,
    stepTranspose,
    playback: describePlayback(song.originalKey, transposeOffset, preference.capo),
  }
}

export type SongSettings = NonNullable<ReturnType<typeof useSongSettings>>
