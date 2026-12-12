import { ListPlus } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type SetlistCandidateRowProps = {
  title: string
  subtitle: string
  thumb: ReactNode
  onAdd: () => Promise<unknown>
}

export function SetlistCandidateRow({ title, subtitle, thumb, onAdd }: SetlistCandidateRowProps) {
  const [isBusy, setIsBusy] = useState(false)

  async function addToSetlist() {
    setIsBusy(true)
    await onAdd()
    setIsBusy(false)
  }

  return (
    <button
      type="button"
      onClick={addToSetlist}
      disabled={isBusy}
      aria-label={`Adicionar ${title} ao repertório`}
      className="flex min-h-[58px] w-full items-center gap-3 border-b border-border px-1.5 py-2 text-left hover:bg-surface-secondary disabled:opacity-60"
    >
      {thumb}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{title}</span>
        <span className="block truncate text-[12.5px] text-text-faint">{subtitle}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 rounded-lg bg-surface-hover px-3 py-2 text-[13px] font-medium text-text-muted">
        <ListPlus size={15} strokeWidth={ICON_STROKE_WIDTH} />
        {isBusy ? 'Adicionando…' : 'Adicionar'}
      </span>
    </button>
  )
}
