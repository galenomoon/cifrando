'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { classifyLine } from '@/lib/cifra'

type Section = {
  lineIndex: number
  label: string
  sectionId: string
}

type Props = {
  content: string
  textSubColor: string
  chordColor: string
  borderColor: string
  headerHeight: number
}

export function SectionCheckpoints({ content, textSubColor, chordColor, borderColor, headerHeight }: Props) {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)

  const sections = useMemo<Section[]>(() =>
    content.split('\n').reduce<Section[]>((accumulator, line, lineIndex) => {
      if (classifyLine(line) !== 'section') return accumulator
      const label = line.trim().slice(1, -1)
      const sectionId = `section-${lineIndex}`
      return [...accumulator, { lineIndex, label, sectionId }]
    }, []),
    [content]
  )

  useEffect(() => {
    if (sections.length === 0) return

    const sectionElements = sections
      .map(section => document.getElementById(section.sectionId))
      .filter((element): element is HTMLElement => element !== null)

    const observer = new IntersectionObserver(
      entries => {
        const visibleEntry = entries.find(entry => entry.isIntersecting)
        if (visibleEntry) setActiveSectionId(visibleEntry.target.id)
      },
      { threshold: 0, rootMargin: '0px 0px -60% 0px' }
    )

    sectionElements.forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [sections])

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (!element) return
    const elementTop = element.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: elementTop - headerHeight - 8, behavior: 'smooth' })
  }, [headerHeight])

  if (sections.length === 0) return null

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-0.5" style={{ borderTop: `1px solid ${borderColor}` }}>
      {sections.map(section => (
        <button
          key={section.sectionId}
          onClick={() => scrollToSection(section.sectionId)}
          className="shrink-0 text-[10px] px-2 py-0.5 rounded-sm transition-colors border"
          style={{
            color: activeSectionId === section.sectionId ? chordColor : textSubColor,
            borderColor: activeSectionId === section.sectionId ? chordColor : borderColor,
          }}
        >
          {section.label}
        </button>
      ))}
    </div>
  )
}
