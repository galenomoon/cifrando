import { NotebookPen } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { SheetDialog } from '../sheet-dialog'
import { SongNotes } from '../song-notes/song-notes'

type MobileNotesButtonProps = {
  songId: string
  songTitle: string
}

export function MobileNotesButton({ songId, songTitle }: MobileNotesButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Notas da música"
        title="Notas"
        className="grid size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text md:hidden"
      >
        <NotebookPen size={18} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      {isOpen && (
        <SheetDialog title="Notas" description={songTitle} onClose={() => setIsOpen(false)}>
          <SongNotes songId={songId} />
        </SheetDialog>
      )}
    </>
  )
}
