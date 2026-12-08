import { ListPlus } from 'lucide-react'
import { useState } from 'react'
import { AddToSetlistDialog } from '../../../components/add-to-setlist-dialog'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type AddToSetlistActionProps = {
  songId: string
  songTitle: string
}

export function AddToSetlistAction({ songId, songTitle }: AddToSetlistActionProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active">
        <ListPlus size={16} strokeWidth={ICON_STROKE_WIDTH} />
        <span className="hidden sm:inline">Repertório</span>
      </button>
      {isOpen && <AddToSetlistDialog songId={songId} songTitle={songTitle} onClose={() => setIsOpen(false)} />}
    </>
  )
}
