import { useCallback, useEffect, useRef } from 'react'
import { updateSongDraft } from '../database/studio-repository'
import type { SongDraftChanges } from '../database/studio-repository'

const DRAFT_SAVE_DELAY_MS = 300

export function useDebouncedSongDraft(songId: string) {
  const pendingChanges = useRef<SongDraftChanges>({})
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const flushDraft = useCallback(() => {
    clearTimeout(timer.current)
    const changes = pendingChanges.current
    pendingChanges.current = {}
    if (Object.keys(changes).length === 0) return
    updateSongDraft(songId, changes)
  }, [songId])

  const scheduleDraft = useCallback(
    (changes: SongDraftChanges) => {
      pendingChanges.current = { ...pendingChanges.current, ...changes }
      clearTimeout(timer.current)
      timer.current = setTimeout(flushDraft, DRAFT_SAVE_DELAY_MS)
    },
    [flushDraft],
  )

  useEffect(() => flushDraft, [flushDraft])

  return scheduleDraft
}
