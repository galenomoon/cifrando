import { Trash } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { countSetlistsWithSong } from '../../../database/setlists-repository'
import { deleteSong } from '../../../database/songs-repository'
import { closeTabsMatching } from '../../../stores/open-tabs-store'

type RemoveSongButtonProps = {
  songId: string
}

function describeRemoval(setlistCount: number) {
  if (setlistCount === 0) return 'Remover da biblioteca?'
  if (setlistCount === 1) return 'Remover da biblioteca? Ela também sai de 1 repertório.'
  return `Remover da biblioteca? Ela também sai de ${setlistCount} repertórios.`
}

export function RemoveSongButton({ songId }: RemoveSongButtonProps) {
  const navigate = useNavigate()
  const [isConfirming, setIsConfirming] = useState(false)
  const setlistCount = useLiveQuery(() => countSetlistsWithSong(songId), [songId], 0)

  async function removeSongAndLeave() {
    await deleteSong(songId)
    closeTabsMatching(tab => tab.path === `/musica/${songId}`)
    navigate('/', { replace: true })
  }

  if (!isConfirming) {
    return (
      <button type="button" aria-label="Remover da biblioteca" title="Remover da biblioteca" onClick={() => setIsConfirming(true)} className="grid size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text">
        <Trash size={17} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    )
  }
  return (
    <div className="flex items-center gap-1.5 text-[13px]">
      <span className="text-text-muted">{describeRemoval(setlistCount)}</span>
      <button type="button" onClick={removeSongAndLeave} className="h-9 rounded-lg bg-surface-hover px-3 font-medium text-text hover:bg-surface-active">
        Remover
      </button>
      <button type="button" onClick={() => setIsConfirming(false)} className="h-9 rounded-lg px-3 text-text-muted hover:bg-surface-hover">
        Cancelar
      </button>
    </div>
  )
}
