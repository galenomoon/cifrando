import { X } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { removeSetlistItem } from '../../../database/setlists-repository'

type RemoveItemButtonProps = {
  itemId: string
  label: string
}

export function RemoveItemButton({ itemId, label }: RemoveItemButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => removeSetlistItem(itemId)}
      className="grid size-9 shrink-0 place-items-center rounded-lg text-text-faint hover:bg-surface-hover hover:text-danger"
    >
      <X size={16} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
