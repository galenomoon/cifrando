import { useNavigate } from 'react-router'
import { startUnsavedComposition } from '../database/studio-repository'
import { requireAccount } from '../services/require-account'
import { buildSongEditPath } from '../utils/build-song-path'

export function useStartComposition() {
  const navigate = useNavigate()

  return function startComposition() {
    requireAccount('Suas composições ficam guardadas na sua conta e aparecem em todos os seus aparelhos.', session => {
      const composition = startUnsavedComposition(session.user.artistName)
      navigate(buildSongEditPath(composition.id))
    })
  }
}
