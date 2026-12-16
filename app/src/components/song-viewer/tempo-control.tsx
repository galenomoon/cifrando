import { NO_TEMPO, computeTapTempo, registerTap, stepTempo } from '@cifrando/core'
import { Pause, Play } from 'lucide-react'
import { useRef } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import type { SongSettings } from '../../hooks/use-song-settings'
import { useMetronome } from '../../hooks/use-metronome'
import { playHapticTap } from '../../utils/haptic-tap'
import { SettingRow } from '../setting-row'
import { StepperControl } from '../stepper-control'

type TempoControlProps = {
  settings: SongSettings
}

const IDLE_PLAY_CLASS_NAME = 'bg-surface-hover text-text-muted hover:text-text'

function describeBeatClassName(currentBeat: number | null) {
  if (currentBeat === null) return IDLE_PLAY_CLASS_NAME
  if (currentBeat === 0) return 'bg-accent text-surface'
  return 'bg-text text-surface'
}

export function TempoControl({ settings }: TempoControlProps) {
  const { preference, changePreference } = settings
  const { tempo } = preference
  const tapsRef = useRef<number[]>([])
  const { isPlaying, currentBeat, toggleMetronome } = useMetronome(tempo)
  const hasTempo = tempo !== NO_TEMPO

  function registerTempoTap() {
    playHapticTap()
    tapsRef.current = registerTap(tapsRef.current, performance.now())
    const tappedTempo = computeTapTempo(tapsRef.current)
    if (tappedTempo === null) return
    changePreference({ tempo: tappedTempo })
  }

  return (
    <SettingRow label="Andamento" hint={hasTempo ? 'bpm' : 'Toque Tap no ritmo'}>
      <div className="flex items-center gap-1.5">
        <StepperControl
          label="Andamento"
          isLabelVisible={false}
          value={hasTempo ? String(tempo) : '—'}
          decreaseLabel="Andamento mais lento"
          increaseLabel="Andamento mais rápido"
          onDecrease={() => changePreference(current => ({ tempo: stepTempo(current.tempo, -1) }))}
          onIncrease={() => changePreference(current => ({ tempo: stepTempo(current.tempo, 1) }))}
        />
        <button
          type="button"
          onClick={registerTempoTap}
          aria-label="Bater no ritmo para medir o andamento"
          className="h-9 rounded-lg bg-surface-hover px-3 text-[12.5px] font-semibold text-text-muted select-none hover:text-text active:bg-surface-active"
        >
          Tap
        </button>
        <button
          type="button"
          onClick={toggleMetronome}
          disabled={!hasTempo}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Parar o metrônomo' : 'Tocar o metrônomo'}
          className={`grid size-9 place-items-center rounded-lg transition-colors duration-75 disabled:opacity-40 ${describeBeatClassName(currentBeat)}`}
        >
          {isPlaying ? <Pause size={15} strokeWidth={ICON_STROKE_WIDTH} /> : <Play size={15} strokeWidth={ICON_STROKE_WIDTH} />}
        </button>
      </div>
    </SettingRow>
  )
}
