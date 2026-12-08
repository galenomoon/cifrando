import { listSections } from '@cifrando/core'
import { useMemo } from 'react'
import { buildSheetBlockId } from '../../utils/sheet-block-id'

type SectionChipsProps = {
  content: string
}

function scrollToSheetBlock(blockIndex: number) {
  document.getElementById(buildSheetBlockId(blockIndex))?.scrollIntoView({ block: 'start', behavior: 'smooth' })
}

export function SectionChips({ content }: SectionChipsProps) {
  const sections = useMemo(() => listSections(content), [content])
  if (sections.length === 0) return null
  return (
    <nav aria-label="Seções" className="flex gap-1.5 overflow-x-auto pb-2.5 [scrollbar-width:none]">
      {sections.map(section => (
        <button
          key={section.blockIndex}
          type="button"
          onClick={() => scrollToSheetBlock(section.blockIndex)}
          className="h-7 shrink-0 rounded-full bg-surface-hover px-3 text-[12.5px] text-text-muted hover:text-text"
        >
          {section.name}
        </button>
      ))}
    </nav>
  )
}
