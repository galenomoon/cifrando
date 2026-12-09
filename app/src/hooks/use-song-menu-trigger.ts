import type { MouseEvent } from 'react'
import { openSongMenu } from '../stores/song-menu-store'

export function useSongMenuTrigger(songId: string) {
  function openSongMenuAtPointer(event: MouseEvent) {
    event.preventDefault()
    openSongMenu({ songId, x: event.clientX, y: event.clientY })
  }
  return { onContextMenu: openSongMenuAtPointer }
}
