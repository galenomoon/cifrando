import { ArrowDownToLine, PanelRight, Pause } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { useAutoScroll } from '../../hooks/use-auto-scroll'
import { useDisplayedContent } from '../../hooks/use-displayed-content'
import { useFollowLogic } from '../../hooks/use-follow-logic'
import { useSongSettings } from '../../hooks/use-song-settings'
import { toggleInspectorVisibility } from '../../stores/inspector-visibility-store'
import { describeSongOriginDetail } from '../../utils/describe-song-origin'
import { readNotesSongId } from '../../utils/read-notes-song-id'
import { FloatWindowButton } from '../float-window-button'
import { PageContainer } from '../page-container'
import { ToggleChip } from '../toggle-chip'
import { ChordDiagramPopover } from './chord-diagram-popover'
import { ListenButton } from './listen-button'
import { LyricsModeButton } from './lyrics-mode-button'
import { MediaPlayerPanel } from './media-player-panel'
import { MobileNotesButton } from './mobile-notes-button'
import { ScrollSpeedControl } from './scroll-speed-control'
import { SectionChips } from './section-chips'
import { SongSettingsButton } from './song-settings-button'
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
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)
  const settings = useSongSettings(song)
  const { isScrolling, toggleAutoScroll, setAutoScroll } = useAutoScroll(viewerRef, settings?.preference.scrollSpeed ?? 1)
  const displayedContent = useDisplayedContent(song.content)
  const activeBlockIndex = useFollowLogic(displayedContent, setAutoScroll)
  const closeChordPopover = useCallback(() => setSelectedChord(null), [])
  const selectChord = useCallback(
    (chord: string, element: HTMLElement) => setSelectedChord({ chord, anchorRect: element.getBoundingClientRect() }),
    [],
  )
  if (!settings) return <div ref={viewerRef} />
  const { preference, playback } = settings
  const notesSongId = readNotesSongId(song)

  return (
    <div ref={viewerRef}>
      <PageContainer isWide hasBottomSpace={false}>
        <header className="flex items-start gap-2 pt-4 pb-2 md:pt-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-[22px] leading-tight font-semibold tracking-tight [overflow-wrap:anywhere] md:text-[28px]">{song.title}</h1>
            <p className="mt-1 truncate text-[13px] text-text-faint">
              {song.artist} · {song.isSaved ? describeSongOriginDetail(song.origin) : 'Prévia do Cifra Club'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {actions}
            {song.mediaLinks.length > 0 && <ListenButton isPlayerOpen={isPlayerOpen} onToggle={() => setIsPlayerOpen(isOpen => !isOpen)} />}
            <FloatWindowButton />
            {notesSongId && <MobileNotesButton songId={notesSongId} songTitle={song.title} />}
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
          <div className="flex items-center gap-1.5 py-2 md:max-w-xl">
            <SongSettingsButton originalKey={song.originalKey} settings={settings} />
            <ToggleChip label="Rolagem" icon={isScrolling ? Pause : ArrowDownToLine} isActive={isScrolling} onToggle={toggleAutoScroll} className="flex-1" />
            <ScrollSpeedControl settings={settings} />
            <LyricsModeButton />
          </div>
          <SectionChips content={displayedContent} />
        </div>
      </div>
      <PageContainer isWide>
        {preference.capo > 0 && (
          <p className="mt-3 text-[12.5px] text-text-faint">
            Capo na {preference.capo}ª casa: formas de {playback.shapeKey || '—'}, soando em {playback.playingKey || '—'}.
          </p>
        )}
        <SongSheet
          content={displayedContent}
          renderOptions={{ semitones: playback.shapeSemitones, useFlats: playback.useFlats, simplify: preference.simplify }}
          fontSize={preference.fontSize}
          columns={preference.columns}
          activeBlockIndex={activeBlockIndex}
          onChordSelect={selectChord}
        />
      </PageContainer>
      {isPlayerOpen && <MediaPlayerPanel songTitle={song.title} mediaLinks={song.mediaLinks} onClose={() => setIsPlayerOpen(false)} />}
      {selectedChord && <ChordDiagramPopover chord={selectedChord.chord} anchorRect={selectedChord.anchorRect} onClose={closeChordPopover} />}
    </div>
  )
}
