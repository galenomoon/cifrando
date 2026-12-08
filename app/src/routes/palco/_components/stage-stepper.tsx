import { Minus, Plus } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'

type StageStepperProps = {
  label: string
  value: string
  decreaseLabel: string
  increaseLabel: string
  onDecrease: () => void
  onIncrease: () => void
}

export function StageStepper({ label, value, decreaseLabel, increaseLabel, onDecrease, onIncrease }: StageStepperProps) {
  return (
    <div className="flex items-center justify-between px-2 py-1.5 text-[13px] text-stage-muted">
      {label}
      <div role="group" aria-label={label} className="flex items-center rounded-lg bg-stage-line">
        <button type="button" aria-label={decreaseLabel} onClick={onDecrease} className="grid size-9 place-items-center text-stage-text">
          <Minus size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
        <output className="min-w-10 text-center font-mono text-[13px] font-bold text-stage-chord">{value}</output>
        <button type="button" aria-label={increaseLabel} onClick={onIncrease} className="grid size-9 place-items-center text-stage-text">
          <Plus size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      </div>
    </div>
  )
}
