import { GitFork, PenLine } from 'lucide-react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { LibrarySong } from '../../../database/library-song'
import { createFork, findForkOf } from '../../../database/studio-repository'
import { requireAccount } from '../../../services/require-account'
import { showToast } from '../../../stores/toast-store'

type EditSongActionProps = {
  song: LibrarySong
}

const ACTION_CLASS_NAME = 'flex h-9 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active'
const FORK_REASON = 'Editar uma cifra do Cifra Club cria a sua versão dela, guardada na sua conta. A original continua igual.'
const EDIT_REASON = 'O que você cria fica guardado na sua conta.'

export function EditSongAction({ song }: EditSongActionProps) {
  const navigate = useNavigate()
  const existingFork = useLiveQuery(async () => (song.origin === 'import' ? ((await findForkOf(song.id)) ?? null) : null), [song.id, song.origin])

  function editSong() {
    if (song.origin !== 'import') return requireAccount(EDIT_REASON, () => navigate(`/estudio/${song.id}`))
    requireAccount(FORK_REASON, async () => {
      const fork = await createFork(song.id)
      if (!existingFork) showToast('Sua versão foi criada · a original continua igual')
      navigate(`/estudio/${fork.id}`)
    })
  }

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
