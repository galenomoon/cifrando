import { describePlayback } from '@cifrando/core'
import { useEffect, useRef } from 'react'
import { SongSheet } from '../../../components/song-viewer/song-sheet'
import { FONT_SIZE_RANGE } from '../../../constants/default-preference'
import type { StageEntry } from '../../../database/stage-setlist'
import type { LibrarySong } from '../../../database/library-song'
import { useDisplayedContent } from '../../../hooks/use-displayed-content'
import { useScrollAnimation } from '../../../hooks/use-scroll-animation'
import { useVerticalOverflow } from '../../../hooks/use-vertical-overflow'

type StageSheetProps = {
  song: LibrarySong
  entry: StageEntry
  fontBias: number
  isAutoScrolling: boolean
  onScrollNeedChange: (needsScroll: boolean) => void
  onAutoScrollStop: () => void
}

function ignoreChordSelection() {
  return undefined
}

export function StageSheet({ song, entry, fontBias, isAutoScrolling, onScrollNeedChange, onAutoScrollStop }: StageSheetProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const playback = describePlayback(song.originalKey, entry.transposeOffset, entry.capo)
  const displayedContent = useDisplayedContent(song.content)
  const fontSize = Math.min(FONT_SIZE_RANGE.max, Math.max(FONT_SIZE_RANGE.min, entry.fontSize + fontBias))
  const needsScroll = useVerticalOverflow(scrollContainerRef, `${song.id}:${fontSize}:${entry.transposeOffset}:${entry.simplify}:${displayedContent.length}`)
  useScrollAnimation(() => scrollContainerRef.current, isAutoScrolling && needsScroll, entry.scrollSpeed, onAutoScrollStop)

  useEffect(() => {
    onScrollNeedChange(needsScroll)
  }, [needsScroll, onScrollNeedChange])

  return (
    <div ref={scrollContainerRef} className="h-full overflow-x-hidden overflow-y-auto overscroll-contain">
      <div className="mx-auto w-full max-w-6xl" data-testid="stage-sheet">
        <div className="flex items-baseline gap-3">
          <strong className="min-w-0 flex-1 text-[20px] leading-tight font-semibold tracking-tight [overflow-wrap:anywhere]">{song.title}</strong>
          <span className="shrink-0 font-mono text-[14px] font-bold text-accent">
            {playback.playingKey}
            {entry.capo > 0 ? ` · capo ${entry.capo}` : ''}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[13px] text-text-faint">{song.artist}</p>
        <SongSheet
          content={displayedContent}
          renderOptions={{ semitones: playback.shapeSemitones, useFlats: playback.useFlats, simplify: entry.simplify }}
          fontSize={fontSize}
          columns={entry.columns}
          onChordSelect={ignoreChordSelection}
        />
      </div>
    </div>
  )
}
