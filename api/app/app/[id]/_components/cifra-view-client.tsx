'use client'

import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { useViewerTheme } from '@/hooks/use-viewer-theme'
import Link from 'next/link'
import Image from 'next/image'
import { FiChevronLeft, FiChevronRight, FiEdit2 } from 'react-icons/fi'
import {
  classifyLine,
  getLineStyle,
  THEME_COLORS,
  detectUseFlats,
  shiftNote,
  transposeChordLine,
} from '@/lib/cifra'
import { useScrollDirection } from '@/hooks/use-scroll-direction'
import { ViewerFabGroup } from './viewer-fab-group'
import { downloadCifraPDF } from '@/lib/pdf/export-pdf'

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

type PlaylistNav = {
  listaId: string
  listaTitle: string
  prevCifra: { id: string; title: string } | null
  nextCifra: { id: string; title: string } | null
}

type Props = {
  id: string
  title: string
  artist: string
  keyName: string
  capo: number
  content: string
  isOwner: boolean
  isLoggedIn: boolean
  authorUsername: string
  defaultIsDark?: boolean
  savedTransposeOffset: number
  playlistNav: PlaylistNav | null
}

export function CifraViewClient({
  id, title, artist, keyName, capo, content, isOwner, isLoggedIn, authorUsername, defaultIsDark = true,
  savedTransposeOffset, playlistNav,
}: Props) {
  const [isDark, toggleDark] = useViewerTheme(defaultIsDark)
  const [fontSize, setFontSize] = useState(13)
  const [transposeOffset, setTransposeOffset] = useState(savedTransposeOffset)

  const scrollDirection = useScrollDirection()
  const headerRef = useRef<HTMLDivElement>(null)
  const [headerHeight, setHeaderHeight] = useState(50)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    const observer = new ResizeObserver(([entry]) => {
      setHeaderHeight(entry.contentRect.height)
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  useEffect(() => () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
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

  const handleTransposeChange = useCallback((offset: number) => {
    setTransposeOffset(offset)
    if (!isLoggedIn) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      fetch(`/api/cifras/${id}/preference`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transposeOffset: offset }),
      })
    }, 1000)
  }, [id, isLoggedIn])

  const handleExport = useCallback(async () => {
    await downloadCifraPDF(
      { title, artist, key: keyName, capo, content },
      transposeOffset,
    )
  }, [title, artist, keyName, capo, content, transposeOffset])

  return (
    <div className="min-h-screen transition-colors duration-150" style={{ backgroundColor: theme.bg }}>
      <div style={{ height: `${headerHeight}px` }} />

      <header
        ref={headerRef}
        className="fixed left-0 right-0 z-10 flex flex-col transition-transform duration-200"
        style={{
          top: 0,
          padding: '10px 16px',
          borderBottom: `1px solid ${theme.border}`,
          backgroundColor: theme.bg,
          transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)',
        }}
      >
        <div className="flex justify-between items-center">
          {isLoggedIn ? (
            <Link
              href={playlistNav ? `/app/listas/${playlistNav.listaId}` : '/app/cifras'}
              aria-label="Voltar"
              className="transition-colors active:scale-95"
              style={{ color: theme.textSub }}
            >
              <FiChevronLeft size={22} />
            </Link>
          ) : (
            <Link
              href="/"
              aria-label="Ir para login"
              className="w-11 h-11 flex items-center justify-center active:scale-95 transition-transform duration-150"
            >
              <Image src="/icon-button.svg" alt="Cifrando" width={32} height={32} priority />
            </Link>
          )}

          {!isLoggedIn && (
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all active:scale-95 touch-manipulation"
              style={{ backgroundColor: '#2DDBFE', color: '#111111' }}
            >
              Criar conta
            </Link>
          )}

          {isOwner && (
            <Link
              href={`/app/${id}/edit`}
              className="flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full font-bold transition-all active:scale-95 touch-manipulation"
              style={{ backgroundColor: '#2DDBFE' }}
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#111111' }}
              >
                <FiEdit2 size={14} strokeWidth={2.5} style={{ color: '#2DDBFE' }} />
              </span>
              <span className="text-sm" style={{ color: '#111111' }}>Editar</span>
            </Link>
          )}
        </div>

        {playlistNav && (
          <div className="flex items-center justify-between gap-2 mt-1.5">
            {playlistNav.prevCifra ? (
              <Link
                href={`/app/${playlistNav.prevCifra.id}?listaId=${playlistNav.listaId}`}
                className="flex items-center gap-1 min-w-0 max-w-[45%] active:scale-95 transition-transform touch-manipulation"
                style={{ color: theme.textSub }}
              >
                <FiChevronLeft size={14} className="shrink-0" />
                <span className="text-xs truncate">{playlistNav.prevCifra.title}</span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}

            {playlistNav.nextCifra ? (
              <Link
                href={`/app/${playlistNav.nextCifra.id}?listaId=${playlistNav.listaId}`}
                className="flex items-center gap-1 min-w-0 max-w-[45%] active:scale-95 transition-transform touch-manipulation justify-end"
                style={{ color: theme.textSub }}
              >
                <span className="text-xs truncate text-right">{playlistNav.nextCifra.title}</span>
                <FiChevronRight size={14} className="shrink-0" />
              </Link>
            ) : (
              <div className="flex-1" />
            )}
          </div>
        )}
      </header>

      <ViewerFabGroup
        fontSize={fontSize}
        isDark={isDark}
        transposeOffset={transposeOffset}
        displayKey={displayKey}
        originalKey={keyName}
        content={content}
        headerHeight={headerHeight}
        onFontSizeChange={setFontSize}
        onToggleDark={toggleDark}
        onTransposeChange={handleTransposeChange}
        onExport={handleExport}
      />

      <div className="max-w-4xl mx-auto w-full flex-1">
        <div style={{ padding: '32px 32px 24px' }}>
          <h1
            className="text-2xl font-bold leading-tight"
            style={{ color: theme.textPrimary }}
          >
            {title || 'Sem título'}
          </h1>

          {(artist || (!isOwner && authorUsername)) && (
            <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
              {artist && (
                <span className="text-base font-semibold" style={{ color: theme.chord }}>
                  {artist}
                </span>
              )}
              {!isOwner && authorUsername && (
                <span className="text-xs" style={{ color: theme.textDim }}>@{authorUsername}</span>
              )}
            </div>
          )}

          {(displayKey || capo > 0) && (
            <div className="mt-3 flex items-center gap-3 text-sm">
              {displayKey && (
                <span style={{ color: theme.textSub }}>
                  Tom: <span style={{ color: theme.chord, fontWeight: 700 }}>{displayKey}</span>
                </span>
              )}
              {capo > 0 && (
                <span style={{ color: theme.textSub }}>Capo {capo}</span>
              )}
            </div>
          )}
        </div>

        <pre
          className="font-mono leading-[1.8] whitespace-pre-wrap break-words"
          style={{ fontSize: `${fontSize}px`, padding: '0 32px 80px' }}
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
