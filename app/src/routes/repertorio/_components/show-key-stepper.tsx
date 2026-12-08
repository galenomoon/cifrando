import { transposeKey } from '@cifrando/core'
import { Minus, Plus } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { shiftSetlistItemTranspose } from '../../../database/setlists-repository'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { formatSemitoneOffset } from '../../../utils/format-semitone-offset'

type ShowKeyStepperProps = {
  item: SetlistDetailItem
  originalKey: string
}

export function ShowKeyStepper({ item, originalKey }: ShowKeyStepperProps) {
  const transposeOffset = item.transposeOverride ?? item.songTransposeOffset
  const keyLabel = transposeKey(originalKey, transposeOffset) || formatSemitoneOffset(transposeOffset)
  const hasShowKey = item.transposeOverride !== null
  return (
    <div role="group" aria-label="Tom neste show" className="flex items-center rounded-lg bg-surface-hover">
      <button type="button" aria-label="Baixar o tom neste show" onClick={() => shiftSetlistItemTranspose(item.id, -1, item.songTransposeOffset)} className="grid size-8 place-items-center text-text-muted hover:text-text">
        <Minus size={14} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      <output title={hasShowKey ? 'Tom definido para este show' : 'Tom salvo na música'} className="min-w-8 text-center font-mono text-[12px] font-bold text-accent">
        {keyLabel}
        {hasShowKey ? '*' : ''}
      </output>
      <button type="button" aria-label="Subir o tom neste show" onClick={() => shiftSetlistItemTranspose(item.id, 1, item.songTransposeOffset)} className="grid size-8 place-items-center text-text-muted hover:text-text">
        <Plus size={14} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    </div>
  )
}
