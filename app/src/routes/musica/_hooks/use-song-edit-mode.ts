import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { LibrarySong } from '../../../database/library-song'
import { useEditSong } from '../../../hooks/use-edit-song'
import { EDIT_MODE_SEARCH_PARAM } from '../../../utils/build-song-path'

const MISSING_SONG = { id: '', origin: 'own' } as const

function isEditModeShortcut(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return false
  return event.key.toLowerCase() === 'e'
}

export function useSongEditMode(song: LibrarySong | null | undefined) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { editSong } = useEditSong(song ?? MISSING_SONG)
  const isEditing = searchParams.has(EDIT_MODE_SEARCH_PARAM) && song?.origin !== undefined && song.origin !== 'import'

  function showReading() {
    navigate({ search: '' }, { replace: true })
  }

  useEffect(() => {
    function toggleEditModeOnShortcut(event: KeyboardEvent) {
      if (!song || !isEditModeShortcut(event)) return
      event.preventDefault()
      if (isEditing) return showReading()
      editSong()
    }
    window.addEventListener('keydown', toggleEditModeOnShortcut)
    return () => window.removeEventListener('keydown', toggleEditModeOnShortcut)
  })

  return { isEditing, showReading, startEditing: editSong }
}
