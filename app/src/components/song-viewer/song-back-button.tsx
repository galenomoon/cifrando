import { ChevronLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'

type SongBackButtonProps = {
  fallbackPath: string
}

const FIRST_HISTORY_ENTRY_KEY = 'default'

export function SongBackButton({ fallbackPath }: SongBackButtonProps) {
  const navigate = useNavigate()
  const { key } = useLocation()

  function goBack() {
    if (key === FIRST_HISTORY_ENTRY_KEY) return navigate(fallbackPath, { replace: true })
    navigate(-1)
  }

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Voltar"
      title="Voltar"
      className="-mt-2 -ml-2 grid size-11 shrink-0 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text md:hidden"
    >
      <ChevronLeft size={22} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
