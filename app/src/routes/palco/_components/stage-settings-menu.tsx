import { transposeKey } from '@cifrando/core'
import { shiftSetlistItemTranspose } from '../../../database/setlists-repository'
import { useLyricsMode } from '../../../hooks/use-lyrics-mode'
import { toggleLyricsMode } from '../../../stores/lyrics-mode-store'
import type { StageEntry } from '../../../database/stage-setlist'
import { formatSemitoneOffset } from '../../../utils/format-semitone-offset'
import { StageStepper } from './stage-stepper'

type StageSettingsMenuProps = {
  entry: StageEntry
  canEditShowKey: boolean
  fontBias: number
  onFontBiasChange: (fontBias: number) => void
  onExit: () => void
}

const FONT_BIAS_STEP = 2

function describeFontBias(fontBias: number) {
  if (fontBias === 0) return 'da música'
  return formatSemitoneOffset(fontBias)
}

export function StageSettingsMenu({ entry, canEditShowKey, fontBias, onFontBiasChange, onExit }: StageSettingsMenuProps) {
  const isLyricsMode = useLyricsMode()
  const showKey = entry.song ? transposeKey(entry.song.originalKey, entry.transposeOffset) || formatSemitoneOffset(entry.transposeOffset) : ''
  return (
    <div role="menu" aria-label="Ajustes do palco" className="absolute right-3 bottom-[calc(62px+env(safe-area-inset-bottom))] z-20 flex w-64 flex-col gap-1 rounded-2xl border border-stage-line bg-stage-raised p-2">
      {entry.kind === 'song' && canEditShowKey && (
        <StageStepper
          label="Tom neste show"
          value={showKey}
          decreaseLabel="Baixar o tom neste show"
          increaseLabel="Subir o tom neste show"
          onDecrease={() => shiftSetlistItemTranspose(entry.id, -1, entry.songTransposeOffset)}
          onIncrease={() => shiftSetlistItemTranspose(entry.id, 1, entry.songTransposeOffset)}
        />
      )}
      <StageStepper
        label="Tamanho"
        value={describeFontBias(fontBias)}
        decreaseLabel="Letra menor"
        increaseLabel="Letra maior"
        onDecrease={() => onFontBiasChange(fontBias - FONT_BIAS_STEP)}
        onIncrease={() => onFontBiasChange(fontBias + FONT_BIAS_STEP)}
      />
      <button
        type="button"
        role="menuitemcheckbox"
        aria-checked={isLyricsMode}
        onClick={toggleLyricsMode}
        className="flex h-11 items-center justify-between rounded-xl px-3 text-[14px] text-stage-text hover:bg-stage-line"
      >
        Modo letra
        <span className={`text-[12.5px] ${isLyricsMode ? 'text-stage-chord' : 'text-stage-muted'}`}>{isLyricsMode ? 'Ligado' : 'Desligado'}</span>
      </button>
      <button type="button" onClick={onExit} className="mt-1 h-11 rounded-xl bg-stage-line font-semibold text-stage-text">
        Sair do palco
      </button>
    </div>
  )
}
