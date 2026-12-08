import { Feather } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { createComposition } from '../database/studio-repository'
import { requireAccount } from '../services/require-account'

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
  return (
    <button type="button" onClick={startComposition} className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active">
      <Feather size={15} strokeWidth={ICON_STROKE_WIDTH} />
      Nova composição
    </button>
  )
}
