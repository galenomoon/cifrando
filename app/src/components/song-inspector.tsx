import { useSongSettings } from '../hooks/use-song-settings'
import { describeSongOrigin } from '../utils/describe-song-origin'
import { readNotesSongId } from '../utils/read-notes-song-id'
import { SongNotes } from './song-notes/song-notes'
import type { ViewerSong } from './song-viewer/viewer-song'

type SongInspectorProps = {
  song: ViewerSong
}

const HEADING_CLASS_NAME = 'mt-5 mb-2 text-[11px] font-semibold tracking-wider text-text-faint uppercase first:mt-0.5'

export function SongInspector({ song }: SongInspectorProps) {
  const settings = useSongSettings(song)
  if (!settings) return null
  const { preference, playback, isShowKey } = settings
  const notesSongId = readNotesSongId(song)

  return (
    <aside aria-label="Detalhes da música" className="hidden w-72 overflow-y-auto border-l border-border bg-surface-secondary px-3.5 pt-3.5 pb-6 md:block">
      <h2 className={HEADING_CLASS_NAME}>Detalhes</h2>
      <dl className="grid grid-cols-[76px_1fr] gap-y-1.5 text-[13px]">
        <dt className="text-text-faint">Original</dt>
        <dd className="font-mono text-[12.5px]">{song.originalKey || '—'}</dd>
        <dt className="text-text-faint">Tocando</dt>
        <dd className="font-mono text-[12.5px]">
          {playback.playingKey || '—'}
          {isShowKey && <span className="font-sans text-text-faint"> · do show</span>}
        </dd>
        <dt className="text-text-faint">Capo</dt>
        <dd className="font-mono text-[12.5px]">{preference.capo > 0 ? `${preference.capo}ª casa` : 'sem'}</dd>
        <dt className="text-text-faint">Origem</dt>
        <dd>{describeSongOrigin(song.origin)}</dd>
      </dl>
      <h2 className={HEADING_CLASS_NAME}>Notas</h2>
      {notesSongId && <SongNotes songId={notesSongId} />}
      {!notesSongId && <p className="text-[13px] leading-normal text-text-faint">Salve a música para escrever notas nela.</p>}
    </aside>
  )
}
