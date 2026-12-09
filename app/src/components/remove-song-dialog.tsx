import { useRemoveSong } from '../hooks/use-remove-song'
import { describeSongRemoval } from '../utils/describe-song-removal'
import { SheetDialog } from './sheet-dialog'

type RemoveSongDialogProps = {
  songId: string
  songTitle: string
  onClose: () => void
}

export function RemoveSongDialog({ songId, songTitle, onClose }: RemoveSongDialogProps) {
  const { setlistCount, removeSong } = useRemoveSong(songId)

  async function confirmRemoval() {
    await removeSong()
    onClose()
  }

  return (
    <SheetDialog title={songTitle} description={describeSongRemoval(setlistCount)} onClose={onClose}>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="h-11 rounded-lg px-4 text-[15px] text-text-muted hover:bg-surface-hover md:h-9 md:text-[13.5px]">
          Cancelar
        </button>
        <button type="button" onClick={confirmRemoval} className="h-11 rounded-lg bg-danger px-4 text-[15px] font-medium text-surface hover:opacity-90 md:h-9 md:text-[13.5px]">
          Remover
        </button>
      </div>
    </SheetDialog>
  )
}
