import { Trash } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { deleteSetlist } from '../../../database/setlists-repository'
import { closeTabsMatching } from '../../../stores/open-tabs-store'

type DeleteSetlistButtonProps = {
  setlistId: string
}

export function DeleteSetlistButton({ setlistId }: DeleteSetlistButtonProps) {
  const navigate = useNavigate()
  const [isConfirming, setIsConfirming] = useState(false)

  async function deleteAndLeave() {
    await deleteSetlist(setlistId)
    closeTabsMatching(tab => tab.path.startsWith(`/repertorios/${setlistId}`))
    navigate('/repertorios', { replace: true })
  }

  if (!isConfirming) {
    return (
      <button type="button" onClick={() => setIsConfirming(true)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text">
        <Trash size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Apagar
      </button>
    )
  }
  return (
    <span className="flex items-center gap-1.5 text-[13px]">
      <span className="text-text-muted">Apagar o repertório? As músicas continuam na biblioteca.</span>
      <button type="button" onClick={deleteAndLeave} className="h-9 rounded-lg bg-surface-hover px-3 font-medium hover:bg-surface-active">
        Apagar
      </button>
      <button type="button" onClick={() => setIsConfirming(false)} className="h-9 rounded-lg px-3 text-text-muted hover:bg-surface-hover">
        Cancelar
      </button>
    </span>
  )
}
