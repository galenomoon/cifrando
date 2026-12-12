import { PictureInPicture2 } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useFloatingWindow } from '../hooks/use-floating-window'
import { enterFloatingWindow } from '../stores/floating-window-store'
import { isDesktopShell } from '../utils/is-desktop-shell'

export function FloatWindowButton() {
  const isFloating = useFloatingWindow()
  if (!isDesktopShell() || isFloating) return null
  return (
    <button
      type="button"
      onClick={enterFloatingWindow}
      aria-label="Flutuar sobre outros apps"
      title="Flutuar sobre outros apps (ex.: Logic)"
      className="grid size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text"
    >
      <PictureInPicture2 size={18} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
