import { numberSetlistSongs, transposeKey } from '@cifrando/core'
import { X } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { StageEntry } from '../../../database/stage-setlist'

type StageSetlistOverlayProps = {
  setlistName: string
  entries: StageEntry[]
  currentIndex: number
  onSelect: (index: number) => void
  onClose: () => void
}

export function StageSetlistOverlay({ setlistName, entries, currentIndex, onSelect, onClose }: StageSetlistOverlayProps) {
  const songNumbers = numberSetlistSongs(entries)
  return (
    <div role="dialog" aria-label="Lista do show" className="absolute inset-0 z-30 overflow-y-auto bg-black/95 px-5 pt-[calc(20px+env(safe-area-inset-top))] pb-5">
      <h2 className="mb-3.5 flex items-center justify-between text-[13px] font-semibold tracking-widest text-stage-muted uppercase">
        {setlistName}
        <button type="button" aria-label="Fechar lista" onClick={onClose} className="grid size-11 place-items-center rounded-xl bg-stage-raised text-stage-muted hover:text-stage-text">
          <X size={18} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      </h2>
      <ol>
        {entries.map((entry, index) => (
          <li key={entry.id}>
            <button
              type="button"
              aria-current={index === currentIndex ? 'true' : undefined}
              onClick={() => onSelect(index)}
              className={`flex w-full items-center gap-3.5 rounded-xl px-3 text-left ${entry.kind === 'break' ? 'min-h-9 text-[12px] tracking-widest text-stage-muted uppercase' : 'min-h-[52px] text-[17px] text-stage-text'} ${index === currentIndex ? 'bg-stage-line' : 'hover:bg-stage-raised'}`}
            >
              {entry.kind === 'song' && <span className="w-6 text-right font-mono text-[13px] font-semibold text-stage-muted">{songNumbers.get(entry.id)}</span>}
              <span className="min-w-0 flex-1 truncate">{entry.kind === 'break' ? entry.label : entry.song?.title}</span>
              {entry.song && <span className="font-mono text-[13px] font-bold text-stage-chord">{transposeKey(entry.song.originalKey, entry.transposeOffset)}</span>}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
