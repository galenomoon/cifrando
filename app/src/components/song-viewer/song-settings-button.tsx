import { DEFAULT_BEATS_PER_BAR, NO_TEMPO, formatTimeSignature } from '@cifrando/core'
import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import type { SongSettings } from '../../hooks/use-song-settings'
import { formatSemitoneOffset } from '../../utils/format-semitone-offset'
import { SheetDialog } from '../sheet-dialog'
import { SongControls } from './song-controls'

type SongSettingsButtonProps = {
  originalKey: string
  settings: SongSettings
}

function describeSettingsSummary(settings: SongSettings) {
  const { preference, playback, transposeOffset } = settings
  const keyLabel = playback.playingKey || formatSemitoneOffset(transposeOffset)
  const capoLabel = preference.capo > 0 ? `capo ${preference.capo}` : ''
  const tempoLabel = preference.tempo !== NO_TEMPO ? `${preference.tempo} bpm` : ''
  const timeSignatureLabel = preference.beatsPerBar !== DEFAULT_BEATS_PER_BAR ? formatTimeSignature(preference.beatsPerBar) : ''
  return [keyLabel, capoLabel, tempoLabel, timeSignatureLabel].filter(Boolean).join(' · ')
}

export function SongSettingsButton({ originalKey, settings }: SongSettingsButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
        aria-label="Ajustes da cifra"
        title="Ajustes da cifra"
        className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-surface-hover px-3 text-[13px] text-text-muted hover:text-text"
      >
        <SlidersHorizontal size={15} strokeWidth={ICON_STROKE_WIDTH} />
        <span className="hidden sm:inline">Ajustes</span>
        <span className="truncate font-mono text-[12.5px] font-bold text-accent">{describeSettingsSummary(settings)}</span>
      </button>
      {isOpen && (
        <SheetDialog title="Ajustes da cifra" description="Valem para esta música, em todos os seus aparelhos." onClose={() => setIsOpen(false)}>
          <SongControls originalKey={originalKey} settings={settings} />
        </SheetDialog>
      )}
    </>
  )
}
