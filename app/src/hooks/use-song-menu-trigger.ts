import type { MouseEvent } from 'react'
import { openSongMenu } from '../stores/song-menu-store'
import type { InlineRenameTarget } from '../stores/song-menu-store'

export function useSongMenuTrigger(songId: string, inlineRename?: InlineRenameTarget) {
  function openSongMenuAtPointer(event: MouseEvent) {
    event.preventDefault()
    openSongMenu({ songId, x: event.clientX, y: event.clientY, inlineRename })
  }
  return { onContextMenu: openSongMenuAtPointer }
}
