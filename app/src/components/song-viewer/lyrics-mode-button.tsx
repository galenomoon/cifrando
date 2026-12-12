import { MicVocal } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { useLyricsMode } from '../../hooks/use-lyrics-mode'
import { toggleLyricsMode } from '../../stores/lyrics-mode-store'

export function LyricsModeButton() {
  const isLyricsMode = useLyricsMode()
  return (
    <button
      type="button"
      aria-label="Modo letra"
      title={isLyricsMode ? 'Mostrar os acordes' : 'Modo letra: esconder os acordes'}
      aria-pressed={isLyricsMode}
      onClick={toggleLyricsMode}
      className={`grid size-9 shrink-0 place-items-center rounded-lg ${isLyricsMode ? 'bg-text text-surface' : 'bg-surface-hover text-text-muted hover:text-text'}`}
    >
      <MicVocal size={16} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
