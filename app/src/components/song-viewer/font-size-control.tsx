import { Type } from 'lucide-react'
import { FONT_SIZE_RANGE } from '../../constants/default-preference'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'

type FontSizeControlProps = {
  fontSize: number
  onChange: (fontSize: number) => void
}

export function FontSizeControl({ fontSize, onChange }: FontSizeControlProps) {
  return (
    <label className="flex h-9 shrink-0 items-center gap-2 rounded-lg bg-surface-hover px-2.5 text-text-faint">
      <Type size={15} strokeWidth={ICON_STROKE_WIDTH} />
      <input
        type="range"
        aria-label="Tamanho da letra"
        min={FONT_SIZE_RANGE.min}
        max={FONT_SIZE_RANGE.max}
        value={fontSize}
        onChange={event => onChange(Number(event.target.value))}
        className="w-24 accent-interactive"
      />
    </label>
  )
}
