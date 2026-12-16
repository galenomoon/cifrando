import type { MouseEvent } from 'react'
import { openSongMenu } from '../stores/song-menu-store'
import type { SongMenuTargets } from '../stores/song-menu-store'

export function useSongMenuTrigger(songId: string, targets: SongMenuTargets = {}) {
  function openSongMenuAtPointer(event: MouseEvent) {
    event.preventDefault()
    openSongMenu({ songId, x: event.clientX, y: event.clientY, ...targets })
  }
  return { onContextMenu: openSongMenuAtPointer }
}
