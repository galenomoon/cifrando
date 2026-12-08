import { listChords, renderChord } from '@cifrando/core'
import { useMemo } from 'react'
import { useSongSettings } from '../hooks/use-song-settings'
import { describeSongOrigin } from '../utils/describe-song-origin'
import { ChordDiagram } from './chord-diagram'
import type { ViewerSong } from './song-viewer/viewer-song'

type SongInspectorProps = {
  song: ViewerSong
}

const HEADING_CLASS_NAME = 'mt-5 mb-2 text-[11px] font-semibold tracking-wider text-text-faint uppercase first:mt-0.5'

export function SongInspector({ song }: SongInspectorProps) {
  const settings = useSongSettings(song)
  const originalChords = useMemo(() => listChords(song.content), [song.content])
  if (!settings) return null
  const { preference, playback, isShowKey } = settings
  const renderOptions = { semitones: playback.shapeSemitones, useFlats: playback.useFlats, simplify: preference.simplify }
  const shownChords = [...new Set(originalChords.map(chord => renderChord(chord, renderOptions)))]

  return (
    <aside aria-label="Detalhes da música" className="hidden w-64 overflow-y-auto border-l border-border bg-surface-secondary px-3.5 pt-3.5 pb-6 md:block">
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
      <h2 className={HEADING_CLASS_NAME}>{preference.capo > 0 ? 'Acordes (formas com capo)' : 'Acordes'}</h2>
      <div className="grid grid-cols-3 gap-1.5 text-text-muted">
        {shownChords.map(chord => (
          <figure key={chord} className="m-0 flex flex-col items-center gap-0.5 py-1.5">
            <ChordDiagram chord={chord} width={54} />
            <figcaption className="font-mono text-[12px] font-bold text-accent">{chord}</figcaption>
          </figure>
        ))}
      </div>
    </aside>
  )
}
