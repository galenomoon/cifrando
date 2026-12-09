import { Feather } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { createComposition } from '../database/studio-repository'
import { requireAccount } from '../services/require-account'
import { HeaderActionButton } from './header-action-button'

type NewCompositionButtonProps = {
  isCompact?: boolean
}

export function NewCompositionButton({ isCompact = false }: NewCompositionButtonProps) {
  const navigate = useNavigate()

  function startComposition() {
    requireAccount('Suas composições ficam guardadas na sua conta e aparecem em todos os seus aparelhos.', async session => {
      const composition = await createComposition(session.user.artistName)
      navigate(`/estudio/${composition.id}`)
    })
  }

  if (isCompact) {
    return (
      <button type="button" aria-label="Nova composição" title="Nova composição" onClick={startComposition} className="grid size-[30px] place-items-center rounded-md text-text-muted hover:bg-surface-hover hover:text-text">
        <Feather size={16} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    )
  }
  return <HeaderActionButton icon={Feather} label="Nova composição" onPress={startComposition} />
}
