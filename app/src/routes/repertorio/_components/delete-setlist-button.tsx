import { Trash } from 'lucide-react'
import { useState } from 'react'
import { DeleteSetlistDialog } from '../../../components/delete-setlist-dialog'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type DeleteSetlistButtonProps = {
  setlistId: string
  setlistName: string
}

export function DeleteSetlistButton({ setlistId, setlistName }: DeleteSetlistButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label="Apagar repertório"
        title="Apagar repertório"
        onClick={() => setIsConfirming(true)}
        className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-hover text-text-muted hover:bg-surface-active hover:text-danger"
      >
        <Trash size={15} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      {isConfirming && <DeleteSetlistDialog setlistId={setlistId} setlistName={setlistName} onClose={() => setIsConfirming(false)} />}
    </>
  )
}
