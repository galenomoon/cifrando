import { findLongestLineLength, renderSheetLine, splitSheetIntoBlocks } from '@cifrando/core'
import type { RenderLineOptions } from '@cifrando/core'
import { useMemo, useRef } from 'react'
import type { ColumnMode } from '../../database/song-preference'
import { useSheetLayout } from '../../hooks/use-sheet-layout'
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
  const layout = useSheetLayout(containerRef, fontSize, columns, longestLineLength)

  return (
    <div ref={containerRef} className="min-w-0 overflow-x-hidden pt-5">
      <article
        data-testid="song-sheet"
        className="gap-x-14 font-mono leading-normal"
        style={{ fontSize: layout.fontSize, columnCount: layout.columnCount }}
      >
        {blocks.map((block, blockIndex) => (
          <div key={blockIndex} id={buildSheetBlockId(blockIndex)} className="mb-[1.1em] scroll-mt-40 break-inside-avoid">
            {block.map((line, lineIndex) => (
              <SheetLine key={lineIndex} line={renderSheetLine(line, renderOptions)} onChordSelect={onChordSelect} />
            ))}
          </div>
        ))}
      </article>
    </div>
  )
}
