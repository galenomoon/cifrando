import { describePlayback, renderSheetLine, splitSheetIntoBlocks } from '@cifrando/core'
import type { RenderedLine } from '@cifrando/core'
import { useEffect, useMemo, useRef } from 'react'
import type { LibrarySong } from '../../../database/library-song'
import { useScrollAnimation } from '../../../hooks/use-scroll-animation'
import { useStageFit } from '../../../hooks/use-stage-fit'

type StageSheetProps = {
  song: LibrarySong
  transposeOffset: number
  capo: number
  simplify: boolean
  fontBias: number
  scrollSpeed: number
  isAutoScrolling: boolean
  onScrollNeedChange: (needsScroll: boolean) => void
  onAutoScrollStop: () => void
}

const STAGE_LINE_CLASS_NAMES: Record<RenderedLine['type'], string> = {
  chord: 'font-extrabold text-stage-chord',
  'chord-annotation': 'text-stage-chord',
  section: 'mb-1 font-sans text-[0.78em] font-semibold tracking-widest text-stage-muted uppercase',
  tab: 'text-[0.88em] text-stage-muted',
  comment: 'text-[0.88em] text-stage-muted italic',
  lyric: '',
}

export function StageSheet({ song, transposeOffset, capo, simplify, fontBias, scrollSpeed, isAutoScrolling, onScrollNeedChange, onAutoScrollStop }: StageSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const playback = describePlayback(song.originalKey, transposeOffset, capo)
  const contentKey = `${song.id}:${transposeOffset}:${capo}:${simplify}`
  const fit = useStageFit(sheetRef, contentKey, fontBias)
  const blocks = useMemo(() => splitSheetIntoBlocks(song.content), [song.content])
  const renderOptions = { semitones: playback.shapeSemitones, useFlats: playback.useFlats, simplify }
  useScrollAnimation(() => scrollContainerRef.current, isAutoScrolling && fit.needsScroll, scrollSpeed, onAutoScrollStop)

  useEffect(() => {
    onScrollNeedChange(fit.needsScroll)
  }, [fit.needsScroll, onScrollNeedChange])

  return (
    <div ref={scrollContainerRef} className={`h-full ${fit.needsScroll ? 'overflow-y-auto' : 'overflow-hidden'}`}>
    <div
      ref={sheetRef}
      data-testid="stage-sheet"
      className="gap-x-12 font-mono leading-[1.42] [column-fill:auto]"
      style={{ fontSize: fit.fontSize, columnCount: fit.columnCount, height: fit.needsScroll ? 'auto' : '100%' }}
    >
      <div className="mb-[0.6em] flex items-baseline gap-3 font-sans break-inside-avoid">
        <strong className="text-[1.25em] font-bold tracking-tight">{song.title}</strong>
        <span className="text-[0.8em] text-stage-muted">{song.artist}</span>
        <span className="ml-auto font-mono text-[0.9em] font-extrabold text-stage-chord">
          {playback.playingKey}
          {capo > 0 ? ` · capo ${capo}` : ''}
        </span>
      </div>
      {blocks.map((block, blockIndex) => (
        <div key={blockIndex} className="mb-[0.9em] break-inside-avoid">
          {block.map((line, lineIndex) => {
            const renderedLine = renderSheetLine(line, renderOptions)
            return (
              <div key={lineIndex} className={`min-h-[1.42em] whitespace-pre ${STAGE_LINE_CLASS_NAMES[renderedLine.type]}`}>
                {renderedLine.text}
              </div>
            )
          })}
        </div>
      ))}
    </div>
    </div>
  )
}
