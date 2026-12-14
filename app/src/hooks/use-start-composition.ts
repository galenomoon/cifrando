import { useNavigate } from 'react-router'
import { createComposition } from '../database/studio-repository'
import { requireAccount } from '../services/require-account'

export function useStartComposition() {
  const navigate = useNavigate()

  return function startComposition() {
    requireAccount('Suas composições ficam guardadas na sua conta e aparecem em todos os seus aparelhos.', async session => {
      const composition = await createComposition(session.user.artistName)
      navigate(`/estudio/${composition.id}`)
    })
  }
}
