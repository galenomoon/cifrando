import { Minus, Plus } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'

type StepperControlProps = {
  label: string
  value: string
  valueTitle?: string
  decreaseLabel: string
  increaseLabel: string
  onDecrease: () => void
  onIncrease: () => void
  isAccent?: boolean
  isLabelVisible?: boolean
  className?: string
}

export function StepperControl({ label, value, valueTitle, decreaseLabel, increaseLabel, onDecrease, onIncrease, isAccent = false, isLabelVisible = true, className = '' }: StepperControlProps) {
  return (
    <div role="group" aria-label={label} className={`flex h-9 shrink-0 items-center justify-between rounded-lg bg-surface-hover ${className}`}>
      {isLabelVisible && <span className="pr-0.5 pl-2.5 text-[11px] font-semibold tracking-wide text-text-faint uppercase">{label}</span>}
      <button type="button" aria-label={decreaseLabel} onClick={onDecrease} className="grid h-9 w-8 place-items-center rounded-lg text-text-muted hover:bg-surface-active hover:text-text">
        <Minus size={15} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      <output title={valueTitle} className={`min-w-9 text-center font-mono text-[13px] font-bold ${isAccent ? 'text-accent' : 'text-text'}`}>
        {value}
      </output>
      <button type="button" aria-label={increaseLabel} onClick={onIncrease} className="grid h-9 w-8 place-items-center rounded-lg text-text-muted hover:bg-surface-active hover:text-text">
        <Plus size={15} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
    </div>
  )
}
