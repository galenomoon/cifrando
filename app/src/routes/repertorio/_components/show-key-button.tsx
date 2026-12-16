import { transposeKey } from '@cifrando/core'
import { useState } from 'react'
import type { SetlistDetailItem } from '../../../database/setlist-detail'
import { formatSemitoneOffset } from '../../../utils/format-semitone-offset'
import { ShowKeySheet } from './show-key-sheet'

type ShowKeyButtonProps = {
  item: SetlistDetailItem
  songTitle: string
  originalKey: string
  canEdit: boolean
}

const KEY_PILL_CLASS_NAME = 'rounded-md bg-accent/15 px-2 py-0.5 font-mono text-[12px] font-bold text-accent'

export function ShowKeyButton({ item, songTitle, originalKey, canEdit }: ShowKeyButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const transposeOffset = item.transposeOverride ?? item.songTransposeOffset
  const keyLabel = `${transposeKey(originalKey, transposeOffset) || formatSemitoneOffset(transposeOffset)}${item.transposeOverride !== null ? '*' : ''}`
  if (!canEdit) {
    return (
      <output aria-label="Tom neste show" className={KEY_PILL_CLASS_NAME}>
        {keyLabel}
      </output>
    )
  }
  return (
    <>
      <button
        type="button"
        aria-label={`Tom neste show: ${keyLabel}`}
        title="Mudar o tom neste show"
        onClick={() => setIsOpen(true)}
        className="grid h-11 min-w-11 shrink-0 place-items-center rounded-lg hover:bg-surface-hover"
      >
        <span className={KEY_PILL_CLASS_NAME}>{keyLabel}</span>
      </button>
      {isOpen && <ShowKeySheet item={item} songTitle={songTitle} keyLabel={keyLabel} onClose={() => setIsOpen(false)} />}
    </>
  )
}
