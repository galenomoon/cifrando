import { useState } from 'react'

type ChordKeyboardProps = {
  onInsert: (text: string) => void
}

const NOTE_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const MODIFIER_KEYS = ['#', 'b', 'm', '7', '9', '4', '/']
const KEY_CLASS_NAME = 'h-11 rounded-lg bg-surface-hover font-mono text-base font-bold text-text active:bg-surface-active'

export function ChordKeyboard({ onInsert }: ChordKeyboardProps) {
  const [isShowingModifiers, setIsShowingModifiers] = useState(false)
  const keys = isShowingModifiers ? MODIFIER_KEYS : NOTE_KEYS
  return (
    <div role="group" aria-label="Teclado de acordes" className="grid grid-cols-8 gap-1.5 border-t border-border bg-surface-secondary px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] md:hidden">
      {keys.map(key => (
        <button key={key} type="button" className={KEY_CLASS_NAME} onMouseDown={event => event.preventDefault()} onClick={() => onInsert(key)}>
          {key}
        </button>
      ))}
      <button
        type="button"
        aria-label={isShowingModifiers ? 'Mostrar notas' : 'Mostrar modificadores'}
        className="h-11 rounded-lg bg-surface-hover text-[12px] font-semibold text-text-muted"
        onMouseDown={event => event.preventDefault()}
        onClick={() => setIsShowingModifiers(current => !current)}
      >
        {isShowingModifiers ? 'ABC' : '#m7'}
      </button>
    </div>
  )
}
