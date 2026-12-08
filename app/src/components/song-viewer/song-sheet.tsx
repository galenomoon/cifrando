import { findLongestLineLength, renderSheetLine, splitSheetIntoBlocks } from '@cifrando/core'
import type { RenderLineOptions } from '@cifrando/core'
import { useMemo, useRef } from 'react'
import type { ColumnMode } from '../../database/song-preference'
import { useSheetColumnCount } from '../../hooks/use-sheet-column-count'
import { buildSheetBlockId } from '../../utils/sheet-block-id'
import { SheetLine } from './sheet-line'

type SongSheetProps = {
  content: string
  renderOptions: RenderLineOptions
  fontSize: number
  columns: ColumnMode
  onChordSelect: (chord: string, element: HTMLElement) => void
}

export function SongSheet({ content, renderOptions, fontSize, columns, onChordSelect }: SongSheetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const blocks = useMemo(() => splitSheetIntoBlocks(content), [content])
  const longestLineLength = useMemo(() => findLongestLineLength(content), [content])
  const columnCount = useSheetColumnCount(containerRef, fontSize, columns, longestLineLength)

  return (
    <div ref={containerRef} className="pt-5">
      <article
        data-testid="song-sheet"
        className="gap-x-14 font-mono leading-normal"
        style={{ fontSize, columnCount }}
      >
        {blocks.map((block, blockIndex) => (
          <div key={blockIndex} id={buildSheetBlockId(blockIndex)} className="mb-[1.1em] scroll-mt-32 overflow-x-auto break-inside-avoid">
            {block.map((line, lineIndex) => (
              <SheetLine key={lineIndex} line={renderSheetLine(line, renderOptions)} onChordSelect={onChordSelect} />
            ))}
          </div>
        ))}
      </article>
    </div>
  )
}
