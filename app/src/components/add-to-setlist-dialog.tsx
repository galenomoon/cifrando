import { ListMusic, Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { addSongToSetlist, createSetlist } from '../database/setlists-repository'
import { useSetlistSummaries } from '../hooks/use-setlist-summaries'
import { showToast } from '../stores/toast-store'
import { addSongToSetlistWithFeedback } from '../utils/add-song-with-feedback'
import { formatSongCount } from '../utils/format-song-count'
import { SheetDialog } from './sheet-dialog'

type AddToSetlistDialogProps = {
  songId: string
  songTitle: string
  onClose: () => void
}

const OPTION_CLASS_NAME = 'flex min-h-[50px] w-full items-center gap-3 rounded-lg px-1.5 text-left text-[15px] hover:bg-surface-secondary'

export function AddToSetlistDialog({ songId, songTitle, onClose }: AddToSetlistDialogProps) {
  const navigate = useNavigate()
  const setlists = useSetlistSummaries()

  async function createSetlistWithSong() {
    const setlist = await createSetlist()
    await addSongToSetlist(setlist.id, songId)
    showToast(`Repertório criado com ${songTitle}`)
    onClose()
    navigate(`/repertorios/${setlist.id}`)
  }

  return (
    <SheetDialog title="Adicionar a um repertório" description={`${songTitle} entra no fim da lista.`} onClose={onClose}>
      {setlists?.map(setlist => (
        <button
          key={setlist.id}
          type="button"
          className={OPTION_CLASS_NAME}
          onClick={async () => {
            await addSongToSetlistWithFeedback(setlist, songId, songTitle)
            onClose()
          }}
        >
          <ListMusic size={18} strokeWidth={ICON_STROKE_WIDTH} className="text-text-faint" />
          <span className="flex-1">{setlist.name}</span>
          <span className="text-[12.5px] text-text-faint">{formatSongCount(setlist.songCount)}</span>
        </button>
      ))}
      <button type="button" className={OPTION_CLASS_NAME} onClick={createSetlistWithSong}>
        <Plus size={18} strokeWidth={ICON_STROKE_WIDTH} className="text-text-faint" />
        Novo repertório
      </button>
    </SheetDialog>
  )
}
