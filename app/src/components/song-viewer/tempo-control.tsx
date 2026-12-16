import { NO_TEMPO, computeTapTempo, registerTap, stepTempo } from '@cifrando/core'
import { Drum, Pause, Play } from 'lucide-react'
import { useRef } from 'react'
import type { SongSettings } from '../../hooks/use-song-settings'
import { useMetronome } from '../../hooks/use-metronome'
import { playHapticTap } from '../../utils/haptic-tap'
import { SettingRow } from '../setting-row'
import { StepperControl } from '../stepper-control'
import { MetronomeModeButton } from './metronome-mode-button'

type TempoControlProps = {
  settings: SongSettings
}

export function TempoControl({ settings }: TempoControlProps) {
  const { preference, changePreference } = settings
  const { tempo, beatsPerBar } = preference
  const tapsRef = useRef<number[]>([])
  const { activeMode, currentBeat, toggleMode } = useMetronome(tempo, beatsPerBar)
  const isCounting = activeMode === 'countIn'
  const isPlaying = activeMode === 'continuous'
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
        <MetronomeModeButton
          icon={Drum}
          label={isCounting ? 'Parar a contagem' : `Contar ${beatsPerBar} tempos para começar`}
          title={`Contagem: ${beatsPerBar} batidas de baqueta e para`}
          isActive={isCounting}
          currentBeat={currentBeat}
          isDisabled={!hasTempo}
          onToggle={() => toggleMode('countIn')}
        />
        <MetronomeModeButton
          icon={isPlaying ? Pause : Play}
          label={isPlaying ? 'Parar o metrônomo' : 'Tocar o metrônomo'}
          title="Metrônomo: segue até você parar"
          isActive={isPlaying}
          currentBeat={currentBeat}
          isDisabled={!hasTempo}
          onToggle={() => toggleMode('continuous')}
        />
      </div>
    </SettingRow>
  )
}
