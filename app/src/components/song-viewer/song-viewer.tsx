import { ArrowDownToLine, Pause } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useAutoScroll } from '../../hooks/use-auto-scroll'
import { useDisplayedContent } from '../../hooks/use-displayed-content'
import { useFollowLogic } from '../../hooks/use-follow-logic'
import { useHideOnScrollDown } from '../../hooks/use-hide-on-scroll-down'
import { useSongSettings } from '../../hooks/use-song-settings'
import { describeSongOriginDetail } from '../../utils/describe-song-origin'
import { readNotesSongId } from '../../utils/read-notes-song-id'
import { PageContainer } from '../page-container'
import { ToggleChip } from '../toggle-chip'
import { ChordDiagramPopover } from './chord-diagram-popover'
import { ListenButton } from './listen-button'
import { MediaPlayerPanel } from './media-player-panel'
import { ScrollSpeedControl } from './scroll-speed-control'
import { SectionChips } from './section-chips'
import { SongBackButton } from './song-back-button'
import { SongSettingsButton } from './song-settings-button'
import { SongSheet } from './song-sheet'
import { ViewerMoreButton } from './viewer-more-button'
import type { ViewerSong } from './viewer-song'

type SongViewerProps = {
  song: ViewerSong
  actions: ReactNode
  contextBar?: ReactNode
  librarySongId?: string
  backPath?: string
}

type SelectedChord = {
  chord: string
  anchorRect: DOMRect
}

export function SongViewer({ song, actions, contextBar, librarySongId = '', backPath = '/' }: SongViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const [selectedChord, setSelectedChord] = useState<SelectedChord | null>(null)
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)
  const settings = useSongSettings(song)
  const { isScrolling, toggleAutoScroll, setAutoScroll } = useAutoScroll(viewerRef, settings?.preference.scrollSpeed ?? 1)
  const displayedContent = useDisplayedContent(song.content)
  const activeBlockIndex = useFollowLogic(displayedContent, setAutoScroll)
  const isToolbarHidden = useHideOnScrollDown(viewerRef)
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
        <header className="flex items-start gap-2 pt-4 pb-2 md:pt-8">
          <SongBackButton fallbackPath={backPath} />
          <div className="min-w-0 flex-1">
            <h1 className="text-[22px] leading-tight font-semibold tracking-tight [overflow-wrap:anywhere] md:text-[28px]">{song.title}</h1>
            <p className="mt-1 truncate text-[13px] text-text-faint">
              {song.artist} · {song.isSaved ? describeSongOriginDetail(song.origin) : 'Prévia do Cifra Club'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {actions}
            {song.mediaLinks.length > 0 && <ListenButton isPlayerOpen={isPlayerOpen} onToggle={() => setIsPlayerOpen(isOpen => !isOpen)} />}
            <ViewerMoreButton librarySongId={librarySongId} reading={{ title: song.title, notesSongId: readNotesSongId(song) }} />
          </div>
        </header>
      </PageContainer>
      <div data-testid="song-toolbar" className={`sticky top-0 z-10 border-b border-border bg-surface transition-transform duration-200 ${isToolbarHidden ? 'max-md:-translate-y-full' : ''}`}>
        <div className="mx-auto w-full max-w-6xl px-4 md:px-10">
          {contextBar}
          <div className="flex items-center gap-1.5 py-2 md:max-w-xl">
            <SongSettingsButton originalKey={song.originalKey} settings={settings} />
            <ToggleChip label="Rolagem" icon={isScrolling ? Pause : ArrowDownToLine} isActive={isScrolling} onToggle={toggleAutoScroll} />
            {isScrolling && <ScrollSpeedControl settings={settings} />}
          </div>
          <SectionChips content={displayedContent} />
        </div>
      </div>
      <PageContainer isWide>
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
