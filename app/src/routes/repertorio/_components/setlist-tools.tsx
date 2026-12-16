import { Flag, Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { addBreakToSetlist } from '../../../database/setlists-repository'
import { SETLIST_CONTEXT_PARAM } from '../../../hooks/use-search-setlist-context'

type SetlistToolsProps = {
  setlistId: string
  breakCount: number
}

export function SetlistTools({ setlistId, breakCount }: SetlistToolsProps) {
  const navigate = useNavigate()
  return (
    <div className="flex gap-1.5 pt-3.5 pb-1.5 md:max-w-sm">
      <button
        type="button"
        onClick={() => navigate(`/buscar?${SETLIST_CONTEXT_PARAM}=${setlistId}`)}
        className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-semibold hover:bg-surface-active"
      >
        <Plus size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Música
      </button>
      <button
        type="button"
        onClick={() => addBreakToSetlist(setlistId, `Set ${breakCount + 2}`)}
        className="flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text"
      >
        <Flag size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Divisória
      </button>
    </div>
  )
}
