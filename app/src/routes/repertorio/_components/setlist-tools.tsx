import { Copy, Flag, Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { addBreakToSetlist, duplicateSetlist } from '../../../database/setlists-repository'
import { SETLIST_CONTEXT_PARAM } from '../../../hooks/use-search-setlist-context'
import { showToast } from '../../../stores/toast-store'
import { DeleteSetlistButton } from './delete-setlist-button'

type SetlistToolsProps = {
  setlistId: string
  setlistName: string
  breakCount: number
}

const TOOL_CLASS_NAME = 'flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-surface-hover px-2 text-[13px] font-medium whitespace-nowrap hover:bg-surface-active'

export function SetlistTools({ setlistId, setlistName, breakCount }: SetlistToolsProps) {
  const navigate = useNavigate()

  async function duplicateAndOpen() {
    const copy = await duplicateSetlist(setlistId)
    showToast('Repertório duplicado')
    navigate(`/repertorios/${copy.id}`)
  }

  return (
    <div className="flex gap-1.5 pt-3.5 pb-1.5 md:max-w-xl">
      <button type="button" className={TOOL_CLASS_NAME} onClick={() => navigate(`/buscar?${SETLIST_CONTEXT_PARAM}=${setlistId}`)}>
        <Plus size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Música
      </button>
      <button type="button" className={TOOL_CLASS_NAME} onClick={() => addBreakToSetlist(setlistId, `Set ${breakCount + 2}`)}>
        <Flag size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Divisória
      </button>
      <button type="button" className={TOOL_CLASS_NAME} onClick={duplicateAndOpen}>
        <Copy size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Duplicar
      </button>
      <DeleteSetlistButton setlistId={setlistId} setlistName={setlistName} />
    </div>
  )
}
