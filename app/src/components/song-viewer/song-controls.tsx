import { WandSparkles } from 'lucide-react'
import { CAPO_RANGE, FONT_SIZE_RANGE } from '../../constants/default-preference'
import type { ColumnMode } from '../../database/song-preference'
import type { SongSettings } from '../../hooks/use-song-settings'
import { formatSemitoneOffset } from '../../utils/format-semitone-offset'
import { SegmentedControl } from '../segmented-control'
import { SettingRow } from '../setting-row'
import { StepperControl } from '../stepper-control'
import { ToggleChip } from '../toggle-chip'
import { TempoControl } from './tempo-control'
import { TimeSignatureControl } from './time-signature-control'

type SongControlsProps = {
  originalKey: string
  settings: SongSettings
}

const COLUMN_OPTIONS: { value: ColumnMode; label: string }[] = [
  { value: 'one', label: '1 coluna' },
  { value: 'two', label: '2 colunas' },
  { value: 'auto', label: 'Auto' },
]

function clampToRange(value: number, range: { min: number; max: number }) {
  return Math.min(range.max, Math.max(range.min, value))
}

export function SongControls({ originalKey, settings }: SongControlsProps) {
  const { preference, changePreference, playback, transposeOffset, isShowKey, stepTranspose } = settings
  const keyLabel = playback.playingKey || formatSemitoneOffset(transposeOffset)
  return (
    <div className="flex flex-col">
      <SettingRow label={isShowKey ? 'Tom do show' : 'Tom'} hint={originalKey ? `Original: ${originalKey}` : undefined}>
        <StepperControl label={isShowKey ? 'Tom do show' : 'Tom'} isLabelVisible={false} value={keyLabel} decreaseLabel="Meio tom abaixo" increaseLabel="Meio tom acima" onDecrease={() => stepTranspose(-1)} onIncrease={() => stepTranspose(1)} isAccent />
      </SettingRow>
      <SettingRow label="Capo" hint={preference.capo > 0 ? `Formas de ${playback.shapeKey || '—'}` : 'Sem capo'}>
        <StepperControl
          label="Capo"
          isLabelVisible={false}
          value={String(preference.capo)}
          decreaseLabel="Capo uma casa abaixo"
          increaseLabel="Capo uma casa acima"
          onDecrease={() => changePreference(current => ({ capo: clampToRange(current.capo - 1, CAPO_RANGE) }))}
          onIncrease={() => changePreference(current => ({ capo: clampToRange(current.capo + 1, CAPO_RANGE) }))}
        />
      </SettingRow>
      <TempoControl settings={settings} />
      <TimeSignatureControl settings={settings} />
      <SettingRow label="Tamanho da letra">
        <StepperControl
          label="Letra"
          isLabelVisible={false}
          value={String(preference.fontSize)}
          decreaseLabel="Letra menor"
          increaseLabel="Letra maior"
          onDecrease={() => changePreference(current => ({ fontSize: clampToRange(current.fontSize - 1, FONT_SIZE_RANGE) }))}
          onIncrease={() => changePreference(current => ({ fontSize: clampToRange(current.fontSize + 1, FONT_SIZE_RANGE) }))}
        />
      </SettingRow>
      <SettingRow label="Colunas">
        <SegmentedControl label="Colunas" options={COLUMN_OPTIONS} value={preference.columns} onChange={columns => changePreference({ columns })} />
      </SettingRow>
      <SettingRow label="Acordes simplificados" hint="Am7(9) vira Am">
        <ToggleChip label="Simplificar" icon={WandSparkles} isActive={preference.simplify} onToggle={() => changePreference(current => ({ simplify: !current.simplify }))} />
      </SettingRow>
    </div>
  )
}
