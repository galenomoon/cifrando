import { Headphones } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'

type ListenButtonProps = {
  isPlayerOpen: boolean
  onToggle: () => void
}

export function ListenButton({ isPlayerOpen, onToggle }: ListenButtonProps) {
  return (
    <button
      type="button"
      aria-label="Ouvir a música"
      aria-pressed={isPlayerOpen}
      title="Ouvir"
      onClick={onToggle}
      className={`grid size-9 place-items-center rounded-lg hover:bg-surface-hover hover:text-text ${isPlayerOpen ? 'text-accent' : 'text-text-muted'}`}
    >
      <Headphones size={18} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
