import { GitFork, PenLine } from 'lucide-react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { LibrarySong } from '../../../database/library-song'
import { useEditSong } from '../../../hooks/use-edit-song'

type EditSongActionProps = {
  song: LibrarySong
}

const ACTION_CLASS_NAME = 'flex h-9 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active'

export function EditSongAction({ song }: EditSongActionProps) {
  const { existingFork, editSong } = useEditSong(song)

  return (
    <>
      {existingFork && (
        <Link to={`/musica/${existingFork.id}`} className={ACTION_CLASS_NAME}>
          <GitFork size={15} strokeWidth={ICON_STROKE_WIDTH} />
          <span className="hidden sm:inline">Minha versão</span>
        </Link>
      )}
      {song.forkOfId && (
        <Link to={`/musica/${song.forkOfId}`} className={ACTION_CLASS_NAME}>
          <GitFork size={15} strokeWidth={ICON_STROKE_WIDTH} />
          <span className="hidden sm:inline">Ver original</span>
        </Link>
      )}
      <button type="button" onClick={editSong} className={ACTION_CLASS_NAME}>
        <PenLine size={15} strokeWidth={ICON_STROKE_WIDTH} />
        <span className="hidden sm:inline">Editar</span>
      </button>
    </>
  )
}
