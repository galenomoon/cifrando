import { Trash } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { useRemoveSong } from '../../../hooks/use-remove-song'
import { describeSongRemoval } from '../../../utils/describe-song-removal'

type RemoveSongButtonProps = {
  songId: string
}

export function RemoveSongButton({ songId }: RemoveSongButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false)
  const { setlistCount, removeSong } = useRemoveSong(songId)

  if (!isConfirming) {
    return (
      <button type="button" aria-label="Remover da biblioteca" title="Remover da biblioteca" onClick={() => setIsConfirming(true)} className="grid size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text">
        <Trash size={17} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    )
  }
  return (
    <div className="flex items-center gap-1.5 text-[13px]">
      <span className="text-text-muted">{describeSongRemoval(setlistCount)}</span>
      <button type="button" onClick={removeSong} className="h-9 rounded-lg bg-surface-hover px-3 font-medium text-text hover:bg-surface-active">
        Remover
      </button>
      <button type="button" onClick={() => setIsConfirming(false)} className="h-9 rounded-lg px-3 text-text-muted hover:bg-surface-hover">
        Cancelar
      </button>
    </div>
  )
}
