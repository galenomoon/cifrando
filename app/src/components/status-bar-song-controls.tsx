import { describePlayback } from '@cifrando/core'
import { CAPO_RANGE } from '../constants/default-preference'
import type { ColumnMode } from '../database/song-preference'
import { useSongPreference } from '../hooks/use-song-preference'
import { formatSemitoneOffset } from '../utils/format-semitone-offset'
import type { ViewerSong } from './song-viewer/viewer-song'

type StatusBarSongControlsProps = {
  song: ViewerSong
}

const NEXT_COLUMN_MODE: Record<ColumnMode, ColumnMode> = { auto: 'one', one: 'two', two: 'auto' }
const COLUMN_MODE_LABELS: Record<ColumnMode, string> = { auto: 'Colunas: auto', one: '1 coluna', two: '2 colunas' }
const BUTTON_CLASS_NAME = 'h-[22px] rounded px-2 hover:bg-surface-hover hover:text-text'

function computeNextCapo(capo: number) {
  if (capo >= CAPO_RANGE.max) return CAPO_RANGE.min
  return capo + 1
}

export function StatusBarSongControls({ song }: StatusBarSongControlsProps) {
  const { preference, changePreference } = useSongPreference(song.preferenceKey)
  if (!preference) return null
  const playback = describePlayback(song.originalKey, preference.transposeOffset, preference.capo)
  const offsetLabel = preference.transposeOffset === 0 ? '' : ` (${formatSemitoneOffset(preference.transposeOffset)})`

  return (
    <>
      <button type="button" title="Clique: meio tom acima" className={BUTTON_CLASS_NAME} onClick={() => changePreference(current => ({ transposeOffset: current.transposeOffset + 1 }))}>
        Tom {playback.playingKey || '—'}
        {offsetLabel}
      </button>
      <button type="button" title="Clique: próxima casa" className={BUTTON_CLASS_NAME} onClick={() => changePreference(current => ({ capo: computeNextCapo(current.capo) }))}>
        Capo {preference.capo}
      </button>
      <button type="button" className={BUTTON_CLASS_NAME} onClick={() => changePreference(current => ({ columns: NEXT_COLUMN_MODE[current.columns] }))}>
        {COLUMN_MODE_LABELS[preference.columns]}
      </button>
    </>
  )
}
