import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import type { NoteColor } from '../../constants/note-colors'

type NotesColorMenuProps = {
  icon: LucideIcon
  label: string
  colors: NoteColor[]
  activeColor: string | null
  swatchKind: 'text' | 'highlight'
  onPick: (color: string | null) => void
}

export function NotesColorMenu({ icon: Icon, label, colors, activeColor, swatchKind, onPick }: NotesColorMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  function pickColor(color: string | null) {
    onPick(color)
    setIsOpen(false)
  }

  return (
    <span className="relative">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={isOpen}
        onMouseDown={event => event.preventDefault()}
        onClick={() => setIsOpen(current => !current)}
        className="flex h-7 items-center gap-0.5 rounded-md px-1.5 text-text-muted hover:bg-surface-hover hover:text-text"
      >
        <Icon size={15} strokeWidth={ICON_STROKE_WIDTH} />
        <span className="h-[3px] w-3 rounded-full" style={{ background: activeColor ?? 'var(--color-text-faint)' }} />
      </button>
      {isOpen && (
        <div role="menu" aria-label={label} className="absolute top-8 left-0 z-20 flex gap-1 rounded-lg border border-border bg-surface-secondary p-1.5 shadow-2xl">
          {colors.map(color => (
            <button
              key={color.label}
              type="button"
              role="menuitemradio"
              aria-checked={activeColor === color.value}
              aria-label={color.label}
              title={color.label}
              onMouseDown={event => event.preventDefault()}
              onClick={() => pickColor(color.value)}
              className={`grid size-6 place-items-center rounded-md border text-[11px] font-semibold ${activeColor === color.value ? 'border-text-muted' : 'border-transparent hover:border-border'}`}
              style={swatchKind === 'text' ? { color: color.value ?? 'var(--color-text)' } : { background: color.value ?? 'transparent' }}
            >
              {swatchKind === 'text' ? 'A' : color.value ? '' : '∅'}
            </button>
          ))}
        </div>
      )}
    </span>
  )
}
