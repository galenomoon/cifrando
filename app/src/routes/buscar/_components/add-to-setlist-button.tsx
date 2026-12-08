import { ListPlus } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type AddToSetlistButtonProps = {
  songTitle: string
  isBusy?: boolean
  onAdd: () => void
}

export function AddToSetlistButton({ songTitle, isBusy = false, onAdd }: AddToSetlistButtonProps) {
  return (
    <button
      type="button"
      onClick={onAdd}
      disabled={isBusy}
      aria-label={`Adicionar ${songTitle} ao repertório`}
      className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active disabled:opacity-60"
    >
      <ListPlus size={15} strokeWidth={ICON_STROKE_WIDTH} />
      {isBusy ? 'Adicionando…' : 'Repertório'}
    </button>
  )
}
