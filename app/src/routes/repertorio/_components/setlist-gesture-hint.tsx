import { Lightbulb, X } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { dismissSetlistGestureHint, readSetlistGestureHintDismissed, subscribeToSetlistGestureHintDismissal } from '../../../stores/setlist-gesture-hint-store'

export function SetlistGestureHint() {
  const isDismissed = useSyncExternalStore(subscribeToSetlistGestureHintDismissal, readSetlistGestureHintDismissed)
  if (isDismissed) return null
  return (
    <p className="mt-3 flex items-center gap-2 rounded-lg bg-surface-secondary py-1 pr-1 pl-3 text-[12.5px] leading-snug text-text-muted md:hidden">
      <Lightbulb size={15} strokeWidth={ICON_STROKE_WIDTH} className="shrink-0 text-accent" />
      <span className="min-w-0 flex-1">Segure uma música para anotar ou tirar do show. Arraste pelo número para mudar a ordem.</span>
      <button type="button" aria-label="Entendi, esconder a dica" onClick={dismissSetlistGestureHint} className="grid size-9 shrink-0 place-items-center rounded-lg text-text-faint hover:text-text">
        <X size={15} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    </p>
  )
}
