import { useState } from 'react'
import { closeSongMenu } from '../../stores/song-menu-store'
import type { ReadingTarget, SongMenuRequest } from '../../stores/song-menu-store'
import { SongMenuPanel } from '../song-menu-panel'
import { ReadingMenuItems } from './reading-menu-items'
import { SongNotesSheet } from './song-notes-sheet'

type ReadingMenuProps = {
  request: SongMenuRequest
  reading: ReadingTarget
}

export function ReadingMenu({ request, reading }: ReadingMenuProps) {
  const [isShowingNotes, setIsShowingNotes] = useState(false)
  if (isShowingNotes && reading.notesSongId) return <SongNotesSheet songId={reading.notesSongId} songTitle={reading.title} onClose={closeSongMenu} />
  return (
    <SongMenuPanel title={reading.title} x={request.x} y={request.y} onClose={closeSongMenu}>
      <ReadingMenuItems reading={reading} onOpenNotes={() => setIsShowingNotes(true)} />
    </SongMenuPanel>
  )
}
