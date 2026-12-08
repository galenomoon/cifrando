import { canEditSetlist, describePlayback, resolveShowTransposeOffset } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import type { ViewerSong } from '../components/song-viewer/viewer-song'
import { database } from '../database/cifrando-database'
import { shiftSetlistItemTranspose } from '../database/setlists-repository'
import { showToast } from '../stores/toast-store'
import { useSongPreference } from './use-song-preference'

export function useSongSettings(song: ViewerSong) {
  const { preference, changePreference } = useSongPreference(song.preferenceKey)
  const setlistItemId = song.setlistItemId
  const setlistContext = useLiveQuery(async () => {
    if (!setlistItemId) return null
    const item = await database.setlistItems.get(setlistItemId)
    if (!item) return null
    const setlist = await database.setlists.get(item.setlistId)
    return { item, canEditShow: setlist ? canEditSetlist(setlist.role) : false }
  }, [setlistItemId])
  const setlistItem = setlistContext === undefined ? undefined : (setlistContext?.item ?? null)
  const canEditShow = setlistContext?.canEditShow ?? true
  const songTransposeOffset = preference?.transposeOffset ?? 0
  const transposeOffset = resolveShowTransposeOffset(setlistItem?.transposeOverride ?? null, songTransposeOffset)
  const isShowKey = setlistItemId !== null

  const stepTranspose = useCallback(
    (semitones: number) => {
      if (setlistItemId && !canEditShow) return showToast('O tom deste show é definido por quem edita o repertório')
      if (setlistItemId) return shiftSetlistItemTranspose(setlistItemId, semitones, songTransposeOffset)
      return changePreference(current => ({ transposeOffset: current.transposeOffset + semitones }))
    },
    [setlistItemId, canEditShow, songTransposeOffset, changePreference],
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
