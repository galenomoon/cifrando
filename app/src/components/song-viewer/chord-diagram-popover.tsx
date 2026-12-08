import { useEffect, useRef } from 'react'
import { ChordDiagram } from '../chord-diagram'

type ChordDiagramPopoverProps = {
  chord: string
  anchorRect: DOMRect
  onClose: () => void
}

const POPOVER_WIDTH = 140
const VIEWPORT_MARGIN = 8

function computePopoverLeft(anchorRect: DOMRect) {
  const centeredLeft = anchorRect.left + anchorRect.width / 2 - POPOVER_WIDTH / 2
  return Math.min(Math.max(VIEWPORT_MARGIN, centeredLeft), window.innerWidth - POPOVER_WIDTH - VIEWPORT_MARGIN)
}

export function ChordDiagramPopover({ chord, anchorRect, onClose }: ChordDiagramPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      if (popoverRef.current?.contains(event.target as Node)) return
      onClose()
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      onClose()
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [onClose])

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Acorde ${chord}`}
      className="fixed z-30 flex flex-col items-center gap-1 rounded-xl border border-border bg-surface px-3.5 pt-3 pb-2.5 text-text-muted shadow-2xl"
      style={{ width: POPOVER_WIDTH, left: computePopoverLeft(anchorRect), top: anchorRect.bottom + VIEWPORT_MARGIN }}
    >
      <strong className="font-mono text-base font-extrabold text-accent">{chord}</strong>
      <ChordDiagram chord={chord} width={92} />
      <span className="text-[11.5px] text-text-faint">violão</span>
    </div>
  )
}
