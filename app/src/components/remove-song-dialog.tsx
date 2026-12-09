import { useRemoveSong } from '../hooks/use-remove-song'
import { describeSongRemoval } from '../utils/describe-song-removal'
import { ConfirmDialog } from './confirm-dialog'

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

  return <ConfirmDialog title={songTitle} description={describeSongRemoval(setlistCount)} confirmLabel="Remover" onConfirm={confirmRemoval} onClose={onClose} />
}
