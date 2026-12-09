import { PanelRight } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { useAutoScroll } from '../../hooks/use-auto-scroll'
import { useSongSettings } from '../../hooks/use-song-settings'
import { toggleInspectorVisibility } from '../../stores/inspector-visibility-store'
import { readNotesSongId } from '../../utils/read-notes-song-id'
import { MobileNotesButton } from './mobile-notes-button'
import { describeSongOriginDetail } from '../../utils/describe-song-origin'
import { PageContainer } from '../page-container'
import { ChordDiagramPopover } from './chord-diagram-popover'
import { SectionChips } from './section-chips'
import { SongControls } from './song-controls'
import { SongSheet } from './song-sheet'
import type { ViewerSong } from './viewer-song'

type SongViewerProps = {
  song: ViewerSong
  actions: ReactNode
  contextBar?: ReactNode
}

type SelectedChord = {
  chord: string
  anchorRect: DOMRect
}

export function SongViewer({ song, actions, contextBar }: SongViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const [selectedChord, setSelectedChord] = useState<SelectedChord | null>(null)
  const settings = useSongSettings(song)
  const { isScrolling, toggleAutoScroll } = useAutoScroll(viewerRef, settings?.preference.scrollSpeed ?? 1)
  const closeChordPopover = useCallback(() => setSelectedChord(null), [])
  const selectChord = useCallback(
    (chord: string, element: HTMLElement) => setSelectedChord({ chord, anchorRect: element.getBoundingClientRect() }),
    [],
  )
  if (!settings) return <div ref={viewerRef} />
  const { preference, playback } = settings

  return (
    <div ref={viewerRef}>
      <PageContainer isWide hasBottomSpace={false}>
        <header className="flex flex-wrap items-end gap-3 pt-6 pb-2.5 md:pt-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-[26px] font-semibold tracking-tight text-balance md:text-[28px]">{song.title}</h1>
            <p className="mt-1 text-[13.5px] text-text-faint">
              {song.artist} · {song.isSaved ? describeSongOriginDetail(song.origin) : 'Prévia do Cifra Club, ainda não salva'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {actions}
            {readNotesSongId(song) && <MobileNotesButton songId={readNotesSongId(song) ?? ''} songTitle={song.title} />}
            <button
              type="button"
              onClick={toggleInspectorVisibility}
              aria-label="Mostrar ou esconder detalhes"
              title="Detalhes"
              className="hidden size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text md:grid"
            >
              <PanelRight size={18} strokeWidth={ICON_STROKE_WIDTH} />
            </button>
          </div>
        </header>
      </PageContainer>
      <div className="sticky top-0 z-10 border-b border-border bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-10">
          {contextBar}
          <SongControls originalKey={song.originalKey} settings={settings} isAutoScrolling={isScrolling} onToggleAutoScroll={toggleAutoScroll} />
          <SectionChips content={song.content} />
        </div>
      </div>
      <PageContainer isWide>
        {preference.capo > 0 && (
          <p className="mt-3 text-[12.5px] text-text-faint">
            Capo na {preference.capo}ª casa: formas de {playback.shapeKey || '—'}, soando em {playback.playingKey || '—'}.
          </p>
        )}
        <SongSheet
          content={song.content}
          renderOptions={{ semitones: playback.shapeSemitones, useFlats: playback.useFlats, simplify: preference.simplify }}
          fontSize={preference.fontSize}
          columns={preference.columns}
          onChordSelect={selectChord}
        />
      </PageContainer>
      {selectedChord && <ChordDiagramPopover chord={selectedChord.chord} anchorRect={selectedChord.anchorRect} onClose={closeChordPopover} />}
    </div>
  )
}
