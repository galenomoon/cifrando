import { useDeleteSetlist } from '../hooks/use-delete-setlist'
import { ConfirmDialog } from './confirm-dialog'

type DeleteSetlistDialogProps = {
  setlistId: string
  setlistName: string
  onClose: () => void
}

export function DeleteSetlistDialog({ setlistId, setlistName, onClose }: DeleteSetlistDialogProps) {
  const deleteSetlistAndLeave = useDeleteSetlist()

  async function confirmDeletion() {
    onClose()
    await deleteSetlistAndLeave(setlistId)
  }

  return (
    <ConfirmDialog
      title={`Apagar ${setlistName}?`}
      description="O repertório some de todos os seus aparelhos. As músicas continuam na biblioteca."
      confirmLabel="Apagar"
      onConfirm={confirmDeletion}
      onClose={onClose}
    />
  )
}
