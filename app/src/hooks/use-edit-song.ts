import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router'
import type { LibrarySong } from '../database/library-song'
import { createFork, findForkOf } from '../database/studio-repository'
import { requireAccount } from '../services/require-account'
import { showToast } from '../stores/toast-store'

const FORK_REASON = 'Editar uma cifra do Cifra Club cria a sua versão dela, guardada na sua conta. A original continua igual.'
const EDIT_REASON = 'O que você cria fica guardado na sua conta.'

export function useEditSong(song: Pick<LibrarySong, 'id' | 'origin'>) {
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

  return { existingFork: existingFork ?? null, editSong }
}
