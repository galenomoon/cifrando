import type { RenderedLine } from '@cifrando/core'

type SheetLineProps = {
  line: RenderedLine
  onChordSelect: (chord: string, element: HTMLElement) => void
}

const LINE_CLASS_NAMES: Record<RenderedLine['type'], string> = {
  chord: 'font-bold text-accent',
  'chord-annotation': 'text-accent',
  section: 'mb-1 font-sans text-[0.8em] font-semibold tracking-widest text-text-faint uppercase',
  tab: 'text-[0.88em] text-text-muted',
  comment: 'text-[0.88em] text-text-faint italic',
  lyric: '',
}

export function SheetLine({ line, onChordSelect }: SheetLineProps) {
  const className = `min-h-[1.5em] whitespace-pre-wrap [overflow-wrap:anywhere] ${LINE_CLASS_NAMES[line.type]}`
  if (line.type === 'section' && line.bar) {
    return (
      <div className={className}>
        {line.text}
        <span className="ml-2 font-mono tracking-normal normal-case opacity-70">c. {line.bar}</span>
      </div>
    )
  }
  if (line.type !== 'chord') return <div className={className}>{line.text}</div>
  return (
    <div className={className}>
      {line.text.split(/(\s+)/).map((part, index) => {
        if (part.trim() === '') return part
        return (
          <button
            key={index}
            type="button"
            className="cursor-pointer rounded-sm hover:bg-accent/15"
            onClick={event => onChordSelect(part, event.currentTarget)}
          >
            {part}
          </button>
        )
      })}
    </div>
  )
}
