import { useLiveQuery } from 'dexie-react-hooks'
import { useLocation, useNavigate } from 'react-router'
import type { LibrarySong } from '../database/library-song'
import { createFork, findForkOf } from '../database/studio-repository'
import { requireAccount } from '../services/require-account'
import { replaceTab } from '../stores/open-tabs-store'
import { showToast } from '../stores/toast-store'
import { buildSongEditPath, buildSongPath } from '../utils/build-song-path'

const FORK_REASON = 'Editar uma cifra do Cifra Club cria a sua versão dela, guardada na sua conta. A original continua igual.'
const EDIT_REASON = 'O que você cria fica guardado na sua conta.'

export function useEditSong(song: Pick<LibrarySong, 'id' | 'origin'>) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const existingFork = useLiveQuery(async () => (song.origin === 'import' ? ((await findForkOf(song.id)) ?? null) : null), [song.id, song.origin])
  const isViewingThisSong = pathname === buildSongPath(song.id)

  function editSong() {
    if (song.origin !== 'import') return requireAccount(EDIT_REASON, () => navigate(buildSongEditPath(song.id), { replace: isViewingThisSong }))
    requireAccount(FORK_REASON, async () => {
      const fork = await createFork(song.id)
      if (!existingFork) showToast('Sua versão foi criada · a original continua igual')
      if (isViewingThisSong) replaceTab(buildSongPath(song.id), { key: buildSongPath(fork.id), path: buildSongPath(fork.id), title: fork.title })
      navigate(buildSongEditPath(fork.id), { replace: isViewingThisSong })
    })
  }

  return { existingFork: existingFork ?? null, editSong }
}
