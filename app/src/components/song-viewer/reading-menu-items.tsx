import { MicVocal, NotebookPen, PanelRight, PictureInPicture2 } from 'lucide-react'
import { useFloatingWindow } from '../../hooks/use-floating-window'
import { useInspectorVisibility } from '../../hooks/use-inspector-visibility'
import { useLyricsMode } from '../../hooks/use-lyrics-mode'
import { enterFloatingWindow } from '../../stores/floating-window-store'
import { toggleInspectorVisibility } from '../../stores/inspector-visibility-store'
import { toggleLyricsMode } from '../../stores/lyrics-mode-store'
import { closeSongMenu } from '../../stores/song-menu-store'
import type { ReadingTarget } from '../../stores/song-menu-store'
import { isDesktopShell } from '../../utils/is-desktop-shell'
import { SongMenuItem } from '../song-menu-item'

type ReadingMenuItemsProps = {
  reading: ReadingTarget
  onOpenNotes: () => void
}

function runAndCloseMenu(action: () => void) {
  closeSongMenu()
  action()
}

export function ReadingMenuItems({ reading, onOpenNotes }: ReadingMenuItemsProps) {
  const isLyricsMode = useLyricsMode()
  const isInspectorVisible = useInspectorVisibility()
  const isFloating = useFloatingWindow()
  return (
    <>
      {reading.notesSongId && <SongMenuItem icon={NotebookPen} label="Notas" className="md:hidden" onSelect={onOpenNotes} />}
      <SongMenuItem icon={MicVocal} label="Modo letra" isPressed={isLyricsMode} onSelect={() => runAndCloseMenu(toggleLyricsMode)} />
      <SongMenuItem icon={PanelRight} label="Painel de detalhes" isPressed={isInspectorVisible} className="max-md:hidden" onSelect={() => runAndCloseMenu(toggleInspectorVisibility)} />
      {isDesktopShell() && !isFloating && <SongMenuItem icon={PictureInPicture2} label="Flutuar sobre outros apps" onSelect={() => runAndCloseMenu(enterFloatingWindow)} />}
    </>
  )
}
