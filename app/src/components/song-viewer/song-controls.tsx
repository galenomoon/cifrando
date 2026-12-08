import type { Playback } from '@cifrando/core'
import { ArrowDownToLine, Pause, WandSparkles } from 'lucide-react'
import { CAPO_RANGE, SCROLL_SPEEDS } from '../../constants/default-preference'
import type { ColumnMode, SongPreference } from '../../database/song-preference'
import type { PreferenceUpdate } from '../../database/preferences-repository'
import { formatSemitoneOffset } from '../../utils/format-semitone-offset'
import { SegmentedControl } from '../segmented-control'
import { StepperControl } from '../stepper-control'
import { ToggleChip } from '../toggle-chip'
import { FontSizeControl } from './font-size-control'

type SongControlsProps = {
  originalKey: string
  preference: SongPreference
  playback: Playback
  onPreferenceChange: (update: PreferenceUpdate) => void
  isAutoScrolling: boolean
  onToggleAutoScroll: () => void
}

const COLUMN_OPTIONS: { value: ColumnMode; label: string }[] = [
  { value: 'one', label: '1 col' },
  { value: 'two', label: '2 col' },
  { value: 'auto', label: 'Auto' },
]

function clampCapo(capo: number) {
  return Math.min(CAPO_RANGE.max, Math.max(CAPO_RANGE.min, capo))
}

function stepScrollSpeed(currentSpeed: number, direction: number) {
  const currentIndex = SCROLL_SPEEDS.indexOf(currentSpeed)
  const nextIndex = Math.min(SCROLL_SPEEDS.length - 1, Math.max(0, currentIndex + direction))
  return SCROLL_SPEEDS[nextIndex]
}

export function SongControls({ originalKey, preference, playback, onPreferenceChange, isAutoScrolling, onToggleAutoScroll }: SongControlsProps) {
  const keyLabel = playback.playingKey || formatSemitoneOffset(preference.transposeOffset)
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-2 [scrollbar-width:none]">
      <StepperControl
        label="Tom"
        value={keyLabel}
        valueTitle={originalKey ? `Original: ${originalKey}` : undefined}
        decreaseLabel="Meio tom abaixo"
        increaseLabel="Meio tom acima"
        onDecrease={() => onPreferenceChange(current => ({ transposeOffset: current.transposeOffset - 1 }))}
        onIncrease={() => onPreferenceChange(current => ({ transposeOffset: current.transposeOffset + 1 }))}
        isAccent
      />
      <StepperControl
        label="Capo"
        value={String(preference.capo)}
        decreaseLabel="Capo uma casa abaixo"
        increaseLabel="Capo uma casa acima"
        onDecrease={() => onPreferenceChange(current => ({ capo: clampCapo(current.capo - 1) }))}
        onIncrease={() => onPreferenceChange(current => ({ capo: clampCapo(current.capo + 1) }))}
      />
      <FontSizeControl fontSize={preference.fontSize} onChange={fontSize => onPreferenceChange({ fontSize })} />
      <SegmentedControl label="Colunas" options={COLUMN_OPTIONS} value={preference.columns} onChange={columns => onPreferenceChange({ columns })} />
      <ToggleChip label="Simplificar" icon={WandSparkles} isActive={preference.simplify} onToggle={() => onPreferenceChange(current => ({ simplify: !current.simplify }))} />
      <ToggleChip label="Rolagem" icon={isAutoScrolling ? Pause : ArrowDownToLine} isActive={isAutoScrolling} onToggle={onToggleAutoScroll} />
      {isAutoScrolling && (
        <StepperControl
          label="Vel."
          value={`${preference.scrollSpeed}×`}
          decreaseLabel="Rolar mais devagar"
          increaseLabel="Rolar mais rápido"
          onDecrease={() => onPreferenceChange(current => ({ scrollSpeed: stepScrollSpeed(current.scrollSpeed, -1) }))}
          onIncrease={() => onPreferenceChange(current => ({ scrollSpeed: stepScrollSpeed(current.scrollSpeed, 1) }))}
        />
      )}
    </div>
  )
}
