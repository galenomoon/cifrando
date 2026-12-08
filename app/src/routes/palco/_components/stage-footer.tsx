import { describeUpcoming, transposeKey } from '@cifrando/core'
import { ArrowDownToLine, List, Pause, SlidersHorizontal } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { StageEntry } from '../../../database/stage-setlist'

type StageFooterProps = {
  entries: StageEntry[]
  currentIndex: number
  songNumber: number | null
  songTotal: number
  onOpenList: () => void
  onOpenSettings: () => void
  canAutoScroll: boolean
  isAutoScrolling: boolean
  onToggleAutoScroll: () => void
}

const STAGE_BUTTON_CLASS_NAME = 'grid size-11 shrink-0 place-items-center rounded-xl bg-stage-raised text-stage-muted hover:text-stage-text'

function describeEntryKey(entry: StageEntry) {
  if (!entry.song) return ''
  return transposeKey(entry.song.originalKey, entry.transposeOffset)
}

function UpcomingText({ entries, currentIndex }: { entries: StageEntry[]; currentIndex: number }) {
  const upcoming = describeUpcoming(entries, currentIndex)
  if (upcoming.kind === 'end') return <>Fim do repertório</>
  if (upcoming.kind === 'break') {
    return (
      <>
        <b className="font-semibold text-stage-text">{upcoming.item.label}</b>
        {upcoming.after?.song && ` · depois: ${upcoming.after.song.title}`}
      </>
    )
  }
  const key = describeEntryKey(upcoming.item)
  return (
    <>
      Próxima: <b className="font-semibold text-stage-text">{upcoming.item.song?.title}</b>
      {key && ` (${key})`}
      {upcoming.item.note && <i className="text-stage-text/80"> · {upcoming.item.note}</i>}
    </>
  )
}

export function StageFooter({ entries, currentIndex, songNumber, songTotal, onOpenList, onOpenSettings, canAutoScroll, isAutoScrolling, onToggleAutoScroll }: StageFooterProps) {
  const currentNote = entries[currentIndex]?.note
  return (
    <footer className="flex min-h-[54px] items-center gap-2.5 border-t border-stage-line px-4 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] text-[13px] text-stage-muted">
      <span className="font-mono text-[13px] font-bold text-stage-text">
        {songNumber ?? '—'}/{songTotal}
      </span>
      <span className="min-w-0 flex-1 truncate" data-testid="stage-upcoming">
        {currentNote && <i className="text-stage-text/80">{currentNote} · </i>}
        <UpcomingText entries={entries} currentIndex={currentIndex} />
      </span>
      {canAutoScroll && (
        <button type="button" aria-label={isAutoScrolling ? 'Pausar rolagem' : 'Rolar sozinho'} aria-pressed={isAutoScrolling} onClick={onToggleAutoScroll} className={STAGE_BUTTON_CLASS_NAME}>
          {isAutoScrolling ? <Pause size={18} strokeWidth={ICON_STROKE_WIDTH} /> : <ArrowDownToLine size={18} strokeWidth={ICON_STROKE_WIDTH} />}
        </button>
      )}
      <button type="button" aria-label="Lista do show" onClick={onOpenList} className={STAGE_BUTTON_CLASS_NAME}>
        <List size={18} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      <button type="button" aria-label="Ajustes do palco" onClick={onOpenSettings} className={STAGE_BUTTON_CLASS_NAME}>
        <SlidersHorizontal size={18} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    </footer>
  )
}
