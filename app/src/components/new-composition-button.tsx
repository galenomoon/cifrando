import { Feather } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useStartComposition } from '../hooks/use-start-composition'
import { HeaderActionButton } from './header-action-button'

type NewCompositionButtonProps = {
  isCompact?: boolean
}

export function NewCompositionButton({ isCompact = false }: NewCompositionButtonProps) {
  const startComposition = useStartComposition()

  if (isCompact) {
    return (
      <button type="button" aria-label="Nova composição" title="Nova composição" onClick={startComposition} className="grid size-[30px] place-items-center rounded-md text-text-muted hover:bg-surface-hover hover:text-text">
        <Feather size={16} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    )
  }
  return <HeaderActionButton icon={Feather} label="Nova composição" onPress={startComposition} />
}
