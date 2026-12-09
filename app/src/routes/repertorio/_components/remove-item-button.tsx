import { CircleMinus } from 'lucide-react'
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
      className="grid size-11 shrink-0 place-items-center rounded-lg text-danger hover:bg-surface-hover"
    >
      <CircleMinus size={20} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
