import { Trash } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ConfirmDialog } from '../../../components/confirm-dialog'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { deleteSetlist } from '../../../database/setlists-repository'
import { closeTabsMatching } from '../../../stores/open-tabs-store'

type DeleteSetlistButtonProps = {
  setlistId: string
  setlistName: string
}

export function DeleteSetlistButton({ setlistId, setlistName }: DeleteSetlistButtonProps) {
  const navigate = useNavigate()
  const [isConfirming, setIsConfirming] = useState(false)

  async function deleteAndLeave() {
    await deleteSetlist(setlistId)
    closeTabsMatching(tab => tab.path.startsWith(`/repertorios/${setlistId}`))
    navigate('/repertorios', { replace: true })
  }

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
      {isConfirming && (
        <ConfirmDialog
          title={`Apagar ${setlistName}?`}
          description="O repertório some de todos os seus aparelhos. As músicas continuam na biblioteca."
          confirmLabel="Apagar"
          onConfirm={deleteAndLeave}
          onClose={() => setIsConfirming(false)}
        />
      )}
    </>
  )
}
