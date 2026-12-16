import { BEATS_PER_BAR_OPTIONS, formatTimeSignature } from '@cifrando/core'
import type { BeatsPerBar } from '@cifrando/core'
import type { SongSettings } from '../../hooks/use-song-settings'
import { SegmentedControl } from '../segmented-control'
import { SettingRow } from '../setting-row'

type TimeSignatureControlProps = {
  settings: SongSettings
}

const TIME_SIGNATURE_OPTIONS = BEATS_PER_BAR_OPTIONS.map(beatsPerBar => ({ value: String(beatsPerBar), label: formatTimeSignature(beatsPerBar) }))

export function TimeSignatureControl({ settings }: TimeSignatureControlProps) {
  const { preference, changePreference } = settings
  return (
    <SettingRow label="Compasso" hint="Tempos do metrônomo e da contagem">
      <SegmentedControl
        label="Compasso"
        options={TIME_SIGNATURE_OPTIONS}
        value={String(preference.beatsPerBar)}
        onChange={value => changePreference({ beatsPerBar: Number(value) as BeatsPerBar })}
      />
    </SettingRow>
  )
}
