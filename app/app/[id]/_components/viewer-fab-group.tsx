'use client'

import { useState, useRef, useCallback, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { FiType, FiChevronsDown, FiSun, FiMoon, FiEdit2, FiList } from 'react-icons/fi'
import { MdTune } from 'react-icons/md'
import { FiSave } from 'react-icons/fi'
import { FabButton, BottomSheet } from '@/app/app/_components/fab-helpers'
import { shiftNote, detectUseFlats, classifyLine } from '@/lib/cifra'

const SPEED_VALUES = [0.3, 0.6, 1.0, 1.5, 2.2] as const
const SPEED_LABELS = ['0.5×', '0.8×', '1×', '1.5×', '2×']

type Section = {
  lineIndex: number
  label: string
  sectionId: string
}

type Sheet = 'fontSize' | 'transpose' | 'autoscroll' | 'sections' | null

type Props = {
  fontSize: number
  isDark: boolean
  transposeOffset: number
  displayKey: string
  originalKey: string
  content: string
  headerHeight: number
  isOwner: boolean
  isPreview: boolean
  editHref: string
  onFontSizeChange: (size: number) => void
  onToggleDark: () => void
  onTransposeChange: (offset: number) => void
  onExitPreview?: () => void
  onSave?: () => void
  isSaving?: boolean
}

export function ViewerFabGroup({
  fontSize,
  isDark,
  transposeOffset,
  displayKey,
  originalKey,
  content,
  headerHeight,
  isOwner,
  isPreview,
  editHref,
  onFontSizeChange,
  onToggleDark,
  onTransposeChange,
  onExitPreview,
  onSave,
  isSaving,
}: Props) {
  const [activeSheet, setActiveSheet] = useState<Sheet>(null)
  const [isScrolling, setIsScrolling] = useState(false)
  const [speedLevel, setSpeedLevel] = useState(2)
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const sections = useMemo<Section[]>(() =>
    content.split('\n').reduce<Section[]>((acc, line, lineIndex) => {
      if (classifyLine(line) !== 'section') return acc
      const label = line.trim().slice(1, -1)
      return [...acc, { lineIndex, label, sectionId: `section-${lineIndex}` }]
    }, []),
    [content]
  )

  useEffect(() => {
    if (sections.length === 0) return
    const elements = sections
      .map(s => document.getElementById(s.sectionId))
      .filter((el): el is HTMLElement => el !== null)

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.find(e => e.isIntersecting)
        if (visible) setActiveSectionId(visible.target.id)
      },
      { threshold: 0, rootMargin: '0px 0px -60% 0px' }
    )
    elements.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [sections])

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (!element) return
    const top = element.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top - headerHeight - 8, behavior: 'smooth' })
    setActiveSheet(null)
  }, [headerHeight])

  const allKeys = useMemo(() => {
    if (!originalKey) return Array.from({ length: 12 }, (_, i) => i === 0 ? '—' : `+${i}`)
    const match = originalKey.match(/^([A-G][#b]?)(.*)$/)
    if (!match) return Array.from({ length: 12 }, (_, i) => `+${i}`)
    const [, root, suffix] = match
    const useFlats = detectUseFlats(originalKey)
    return Array.from({ length: 12 }, (_, i) => shiftNote(root, i, useFlats) + suffix)
  }, [originalKey])

  const normalizedOffset = ((transposeOffset % 12) + 12) % 12

  const stopScroll = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    setIsScrolling(false)
  }, [])

  const startScroll = useCallback((level: number) => {
    const speed = SPEED_VALUES[level]
    function step() {
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight
      if (window.scrollY >= maxScrollY) {
        setIsScrolling(false)
        animationFrameRef.current = null
        return
      }
      window.scrollBy(0, speed)
      animationFrameRef.current = requestAnimationFrame(step)
    }
    animationFrameRef.current = requestAnimationFrame(step)
    setIsScrolling(true)
  }, [])

  const toggleScroll = useCallback(() => {
    if (isScrolling) {
      stopScroll()
      return
    }
    startScroll(speedLevel)
  }, [isScrolling, speedLevel, startScroll, stopScroll])

  const changeSpeed = useCallback((delta: number) => {
    const newLevel = Math.max(0, Math.min(4, speedLevel + delta))
    setSpeedLevel(newLevel)
    if (!isScrolling) return
    stopScroll()
    startScroll(newLevel)
  }, [speedLevel, isScrolling, stopScroll, startScroll])

  useEffect(() => () => stopScroll(), [stopScroll])

  const closeSheet = useCallback(() => setActiveSheet(null), [])
  const toggleSheet = useCallback((sheet: Sheet) => {
    setActiveSheet(s => s === sheet ? null : sheet)
  }, [])

  return (
    <>

      <div className="fixed right-4 bottom-6 z-40 flex flex-col items-center gap-2">
        <FabButton
          icon={<FiChevronsDown size={18} />}
          active={isScrolling}
          onClick={() => toggleSheet('autoscroll')}
          title="Rolagem automática"
        />
        <FabButton
          icon={<MdTune size={19} />}
          active={transposeOffset !== 0}
          onClick={() => toggleSheet('transpose')}
          title="Transpor tom"
        />
        <FabButton
          icon={<FiType size={17} />}
          onClick={() => toggleSheet('fontSize')}
          title="Tamanho da fonte"
        />
        <FabButton
          icon={isDark ? <FiSun size={17} /> : <FiMoon size={17} />}
          active={!isDark}
          onClick={onToggleDark}
          title={isDark ? 'Modo claro' : 'Modo escuro'}
        />
        {sections.length > 0 && (
          <FabButton
            icon={<FiList size={17} />}
            onClick={() => toggleSheet('sections')}
            title="Seções"
          />
        )}
        {onSave && (
          <FabButton
            icon={<FiSave size={17} />}
            primary
            loading={isSaving}
            onClick={onSave}
            title="Salvar"
          />
        )}
        {onExitPreview && (
          <FabButton
            icon={<FiEdit2 size={17} />}
            onClick={onExitPreview}
            title="Voltar ao editor"
          />
        )}
        {isOwner && !isPreview && (
          <Link
            href={editHref}
            aria-label="Editar"
            className="w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-200 active:scale-95"
            style={{
              backgroundColor: '#1a1e2b',
              borderColor: '#252838',
              color: '#c8cdd6',
              boxShadow: '0 2px 12px rgba(0,0,0,0.4)',
            }}
          >
            <FiEdit2 size={17} />
          </Link>
        )}
      </div>

      <BottomSheet open={activeSheet === 'fontSize'} onClose={closeSheet} title="Tamanho da fonte">
        <div className="flex items-center justify-center gap-8 py-4">
          <button
            onClick={() => onFontSizeChange(Math.max(11, fontSize - 1))}
            disabled={fontSize <= 11}
            className="w-14 h-14 rounded-full border text-2xl flex items-center justify-center transition-colors disabled:opacity-30 active:scale-95"
            style={{ backgroundColor: '#1e2130', borderColor: '#2a2e3d', color: '#c8cdd6' }}
          >
            −
          </button>
          <span className="text-3xl font-mono tabular-nums w-12 text-center" style={{ color: '#2DDBFE' }}>
            {fontSize}
          </span>
          <button
            onClick={() => onFontSizeChange(Math.min(24, fontSize + 1))}
            disabled={fontSize >= 24}
            className="w-14 h-14 rounded-full border text-2xl flex items-center justify-center transition-colors disabled:opacity-30 active:scale-95"
            style={{ backgroundColor: '#1e2130', borderColor: '#2a2e3d', color: '#c8cdd6' }}
          >
            +
          </button>
        </div>
        <p className="text-center text-[10px] pb-2" style={{ color: '#3a3f52' }}>mín. 11 · máx. 24</p>
      </BottomSheet>

      <BottomSheet open={activeSheet === 'transpose'} onClose={closeSheet} title="Transpor tom">
        <div
          className="w-full pb-2"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 10 }}
        >
          {allKeys.map((keyLabel, i) => {
            const isOriginal = i === 0
            const isSelected = normalizedOffset === i
            return (
              <button
                key={i}
                onClick={() => onTransposeChange(i)}
                className="w-full aspect-square rounded-full text-sm font-bold transition-all duration-150 active:scale-95 flex items-center justify-center"
                style={{
                  backgroundColor: isSelected ? '#2DDBFE' : '#1e2130',
                  color: isSelected ? '#0f1117' : '#c8cdd6',
                  border: `2px solid ${isOriginal || isSelected ? '#2DDBFE' : '#2a2e3d'}`,
                }}
              >
                {keyLabel}
              </button>
            )
          })}
        </div>
      </BottomSheet>

      <BottomSheet open={activeSheet === 'sections'} onClose={closeSheet} title="Seções">
        <div className="flex flex-col gap-1.5 pb-2 max-h-64 overflow-y-auto">
          {sections.map((section, index) => {
            const isActive = activeSectionId === section.sectionId
            return (
              <button
                key={section.sectionId}
                onClick={() => scrollToSection(section.sectionId)}
                className="w-full text-left px-3 py-3 rounded-xl text-sm font-medium transition-all duration-150 active:scale-[0.98] border flex items-center gap-3"
                style={{
                  backgroundColor: isActive ? 'rgba(45,219,254,0.08)' : '#1e2130',
                  color: isActive ? '#2DDBFE' : '#c8cdd6',
                  borderColor: isActive ? 'rgba(45,219,254,0.4)' : '#2a2e3d',
                }}
              >
                <span
                  className="w-6 h-6 rounded-lg text-[10px] font-bold flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isActive ? 'rgba(45,219,254,0.15)' : '#252838',
                    color: isActive ? '#2DDBFE' : '#3a3f52',
                  }}
                >
                  {index + 1}
                </span>
                <span className="flex-1">{section.label}</span>
              </button>
            )
          })}
        </div>
      </BottomSheet>

      <BottomSheet open={activeSheet === 'autoscroll'} onClose={closeSheet} title="Rolagem automática">
        <div className="space-y-3 pb-2">
          <div className="flex gap-1.5">
            {SPEED_LABELS.map((label, i) => (
              <button
                key={i}
                onClick={() => changeSpeed(i - speedLevel)}
                className="flex-1 rounded-2xl text-xs font-bold transition-all duration-150 active:scale-95 border flex items-center justify-center"
                style={{
                  height: 52,
                  backgroundColor: speedLevel === i ? '#2DDBFE' : '#1a1e2b',
                  color: speedLevel === i ? '#0f1117' : '#545870',
                  borderColor: speedLevel === i ? '#2DDBFE' : '#252838',
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={toggleScroll}
            className="w-full rounded-2xl text-sm font-bold transition-all active:scale-[0.98] border flex items-center justify-center gap-2"
            style={{
              height: 56,
              backgroundColor: isScrolling ? '#2DDBFE' : '#1a1e2b',
              color: isScrolling ? '#0f1117' : '#c8cdd6',
              borderColor: isScrolling ? '#2DDBFE' : '#252838',
            }}
          >
            <span>{isScrolling ? '⏸' : '▶'}</span>
            <span>{isScrolling ? 'Pausar' : 'Iniciar'}</span>
          </button>
        </div>
      </BottomSheet>
    </>
  )
}
