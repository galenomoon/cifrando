'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
  classifyLine,
  getLineStyle,
  THEME_COLORS,
  detectUseFlats,
  shiftNote,
  transposeChordLine,
} from '@/lib/cifra'
import { useScrollDirection } from '@/hooks/use-scroll-direction'
import { SectionCheckpoints } from './section-checkpoints'
import { AutoScrollFab } from './auto-scroll-fab'

const DARK = {
  bg:         '#0f1117',
  border:     '#2a2e3d',
  textPrimary:'#c8cdd6',
  textSub:    '#545870',
  textDim:    '#3a3f52',
  editBorder: '#2a2e3d',
  editText:   '#c8cdd6',
  ...THEME_COLORS.dark,
}

const LIGHT = {
  bg:         '#f9fafb',
  border:     '#e5e7eb',
  textPrimary:'#111827',
  textSub:    '#6b7280',
  textDim:    '#d1d5db',
  editBorder: '#d1d5db',
  editText:   '#374151',
  ...THEME_COLORS.light,
}

type Props = {
  id: string
  title: string
  artist: string
  keyName: string
  capo: number
  content: string
  isOwner: boolean
  authorUsername: string
  isPreview?: boolean
  topOffset?: number
}

export function CifraViewClient({
  id, title, artist, keyName, capo, content, isOwner, authorUsername, isPreview = false, topOffset = 0,
}: Props) {
  const [isDark, setIsDark] = useState(true)
  const [fontSize, setFontSize] = useState(15)
  const [transposeOffset, setTransposeOffset] = useState(0)
  const [isAutoScrollActive, setIsAutoScrollActive] = useState(false)

  useEffect(() => {
    setIsDark(window.matchMedia('(prefers-color-scheme: dark)').matches)
  }, [])

  const scrollDirection = useScrollDirection()
  const headerRef = useRef<HTMLDivElement>(null)
  const [headerHeight, setHeaderHeight] = useState(50)

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    const observer = new ResizeObserver(([entry]) => {
      setHeaderHeight(entry.contentRect.height)
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  const theme = isDark ? DARK : LIGHT
  const useFlats = detectUseFlats(keyName)

  const displayKey = useMemo(() => {
    if (transposeOffset === 0) return keyName
    if (!keyName) return ''
    const match = keyName.match(/^([A-G][#b]?)(.*)$/)
    if (!match) return keyName
    return shiftNote(match[1], transposeOffset, useFlats) + match[2]
  }, [keyName, transposeOffset, useFlats])

  const processedLines = useMemo(() =>
    content.split('\n').map(line => {
      const type = classifyLine(line)
      return {
        text: type === 'chord' ? transposeChordLine(line, transposeOffset, useFlats) : line,
        type,
      }
    }),
    [content, transposeOffset, useFlats]
  )

  return (
    <div className="min-h-screen transition-colors duration-150" style={{ backgroundColor: theme.bg }}>
      <div style={{ height: `${headerHeight + topOffset}px` }} />
      <header
        ref={headerRef}
        className="fixed left-0 right-0 z-10 px-4 py-3 flex flex-col gap-2 shrink-0 transition-transform duration-200"
        style={{
          top: topOffset,
          borderBottom: `1px solid ${theme.border}`,
          backgroundColor: theme.bg,
          transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <Link href="/app" className="text-xs shrink-0 transition-colors" style={{ color: theme.textSub }}>
            ← Voltar
          </Link>

          <div className="flex items-center gap-3 min-w-0 flex-wrap justify-end">
            <div className="flex items-center gap-0.5 shrink-0">
              <button onClick={() => setFontSize(s => Math.max(11, s - 1))} className="px-1.5 py-1 text-[10px] transition-colors" style={{ color: theme.textSub }}>A−</button>
              <button onClick={() => setFontSize(s => Math.min(24, s + 1))} className="px-1.5 py-1 text-xs transition-colors" style={{ color: theme.textSub }}>A+</button>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px]" style={{ color: theme.textDim }}>Tom</span>
              <button onClick={() => setTransposeOffset(o => Math.max(-11, o - 1))} className="text-[10px] w-5 text-center transition-colors" style={{ color: theme.textSub }}>▼</button>
              <span className="text-xs min-w-[2.5rem] text-center" style={{ color: theme.chord }}>
                {displayKey
                  ? displayKey
                  : transposeOffset !== 0
                  ? (transposeOffset > 0 ? `+${transposeOffset}` : `${transposeOffset}`)
                  : '—'}
              </span>
              <button onClick={() => setTransposeOffset(o => Math.min(11, o + 1))} className="text-[10px] w-5 text-center transition-colors" style={{ color: theme.textSub }}>▲</button>
              {transposeOffset !== 0 && (
                <button onClick={() => setTransposeOffset(0)} className="text-[10px] ml-0.5 transition-colors" style={{ color: theme.textDim }} title="Resetar tom">↺</button>
              )}
            </div>

            {!isAutoScrollActive && (
              <button
                onClick={() => setIsAutoScrollActive(true)}
                className="text-[10px] px-2 py-1 rounded-sm border transition-colors shrink-0"
                style={{ color: theme.textSub, borderColor: theme.border }}
                title="Auto-scroll"
              >
                ⏩
              </button>
            )}

            <button
              onClick={() => setIsDark(d => !d)}
              className="text-[10px] px-2 py-1 rounded-sm border transition-colors"
              style={{ color: theme.textSub, borderColor: theme.border }}
              title={isDark ? 'Modo claro' : 'Modo escuro'}
            >
              {isDark ? '☀' : '◑'}
            </button>
          </div>

          {isOwner && !isPreview && (
            <Link
              href={`/app/${id}/edit`}
              className="text-xs px-3 py-1.5 rounded-sm border transition-colors shrink-0"
              style={{ color: theme.editText, borderColor: theme.editBorder }}
            >
              Editar
            </Link>
          )}
        </div>
        <SectionCheckpoints
          content={content}
          textSubColor={theme.textSub}
          chordColor={theme.chord}
          borderColor={theme.border}
          headerHeight={headerHeight}
        />
      </header>

      {isAutoScrollActive && (
        <AutoScrollFab onClose={() => setIsAutoScrollActive(false)} />
      )}

      <div className="max-w-4xl mx-auto w-full px-5 py-4 shrink-0" style={{ borderBottom: `1px solid ${theme.border}` }}>
        <h1 className="text-base font-semibold" style={{ color: theme.textPrimary }}>{title || 'Sem título'}</h1>
        <div className="flex items-center gap-4 mt-1 flex-wrap">
          {artist && <span className="text-xs" style={{ color: theme.textSub }}>{artist}</span>}
          {!isOwner && !isPreview && authorUsername && (
            <span className="text-xs" style={{ color: theme.textDim }}>@{authorUsername}</span>
          )}
          {capo > 0 && <span className="text-xs" style={{ color: theme.textSub }}>Capo {capo}</span>}
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full flex-1">
        <pre
          className="font-mono leading-[1.8] whitespace-pre-wrap break-words"
          style={{ fontSize: `${fontSize}px`, padding: '24px 32px' }}
        >
          {processedLines.map((line, i) => {
            if (line.type === 'chord-annotation') {
              const open  = line.text.indexOf('(')
              const close = line.text.lastIndexOf(')')
              const before  = open  !== -1 ? line.text.slice(0, open + 1)  : ''
              const inner   = open  !== -1 && close > open ? line.text.slice(open + 1, close) : line.text
              const after   = close !== -1 ? line.text.slice(close) : ''
              return (
                <span key={i}>
                  <span style={{ color: theme.textPrimary }}>{before}</span>
                  <span style={{ color: theme.chord, fontWeight: '900' }}>{inner}</span>
                  <span style={{ color: theme.textPrimary }}>{after}</span>
                  {'\n'}
                </span>
              )
            }
            const style = getLineStyle(line.type)
            const color =
              line.type === 'chord'   ? theme.chord
              : line.type === 'tab'   ? theme.tab
              : line.type === 'comment' ? theme.comment
              : theme.textPrimary
            return (
              <span
                key={i}
                id={line.type === 'section' ? `section-${i}` : undefined}
                style={{ color, ...style }}
              >
                {line.text || '\u00A0'}
                {'\n'}
              </span>
            )
          })}
        </pre>
      </div>
    </div>
  )
}
