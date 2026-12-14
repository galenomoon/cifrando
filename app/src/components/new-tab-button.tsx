import { Plus } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useStartComposition } from '../hooks/use-start-composition'

export function NewTabButton() {
  const startComposition = useStartComposition()
  return (
    <button
      type="button"
      aria-label="Nova cifra"
      title="Nova cifra (⌘T)"
      onClick={startComposition}
      className="mb-[3px] ml-1 grid size-7 shrink-0 place-items-center self-end rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-text"
    >
      <Plus size={16} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
