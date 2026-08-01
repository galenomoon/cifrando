'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { FiChevronLeft } from 'react-icons/fi'
import { toast } from 'sonner'
import { CifraEditor } from './cifra-editor'
import { EditorToolbar } from './editor-toolbar'
import { EditorFabGroup } from './editor-fab-group'
import { CifraViewClient } from '@/app/app/[id]/_components/cifra-view-client'
import { useScrollDirection } from '@/hooks/use-scroll-direction'
import { useColorScheme } from '@/hooks/use-color-scheme'
import type { EditorView } from '@codemirror/view'

const DARK = {
  bg:          '#0f1117',
  border:      '#2a2e3d',
  textPrimary: '#c8cdd6',
  textSub:     '#545870',
  textDim:     '#3a3f52',
  chord:       '#2DDBFE',
}

const LIGHT = {
  bg:          '#f9fafb',
  border:      '#e5e7eb',
  textPrimary: '#111827',
  textSub:     '#6b7280',
  textDim:     '#d1d5db',
  chord:       '#1AAFEA',
}

type CifraData = {
  id: string
  title: string
  artist: string
  key: string
  capo: number
  isPublic: boolean
  content: string
}

type Props =
  | { mode: 'new' }
  | { mode: 'edit'; initialData: CifraData }

export function CifraPageClient(props: Props) {
  const router = useRouter()
  const editorViewRef = useRef<EditorView | null>(null)

  const initial = props.mode === 'edit' ? props.initialData : null

  const [isDark, setIsDark] = useColorScheme()
  const [title, setTitle] = useState(initial?.title ?? '')
  const [artist, setArtist] = useState(initial?.artist ?? '')
  const [key, setKey] = useState(initial?.key ?? '')
  const [capo] = useState(initial?.capo ?? 0)
  const [isPublic, setIsPublic] = useState(initial?.isPublic ?? false)
  const [content, setContent] = useState(initial?.content ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [toolbarVisible, setToolbarVisible] = useState(false)
  const [fontSize, setFontSize] = useState(13)
  const [isPreviewMode, setIsPreviewMode] = useState(false)

  const theme = isDark ? DARK : LIGHT

  const scrollDirection = useScrollDirection()
  const headerRef = useRef<HTMLDivElement>(null)
  const [headerHeight, setHeaderHeight] = useState(50)

  const savedStateRef = useRef({
    title: initial?.title ?? '',
    artist: initial?.artist ?? '',
    key: initial?.key ?? '',
    isPublic: initial?.isPublic ?? false,
    content: initial?.content ?? '',
  })

  const hasUnsavedChanges =
    title !== savedStateRef.current.title ||
    artist !== savedStateRef.current.artist ||
    key !== savedStateRef.current.key ||
    isPublic !== savedStateRef.current.isPublic ||
    content !== savedStateRef.current.content

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    const observer = new ResizeObserver(([entry]) => {
      setHeaderHeight(entry.contentRect.height)
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  const handleSave = async () => {
    if (!content.trim()) {
      toast.error('Conteúdo não pode ser vazio')
      return
    }
    setIsSaving(true)
    try {
      if (props.mode === 'new') {
        const res = await fetch('/api/cifras', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: title || 'Sem título', content, artist, key, capo, isPublic }),
        })
        if (!res.ok) {
          const data = await res.json()
          toast.error(data.error ?? 'Erro ao salvar')
          return
        }
        const { cifra } = await res.json()
        router.push(`/app/${cifra.id}/edit`)
        return
      }

      const res = await fetch(`/api/cifras/${props.initialData.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, artist, key, capo, isPublic }),
      })
      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error ?? 'Erro ao salvar')
        return
      }
      savedStateRef.current = { title, artist, key, isPublic, content }
      toast.success('Salvo')
    } finally {
      setIsSaving(false)
    }
  }

  const handleInsert = useCallback((text: string) => {
    const view = editorViewRef.current
    if (!view) return

    if (text === '\b') {
      const { from, to } = view.state.selection.main
      if (from === to && from > 0) {
        view.dispatch({ changes: { from: from - 1, to: from, insert: '' } })
      } else {
        view.dispatch({ changes: { from, to, insert: '' } })
      }
      view.focus()
      return
    }

    const { from, to } = view.state.selection.main
    view.dispatch({
      changes: { from, to, insert: text },
      selection: { anchor: from + text.length },
    })
    view.focus()
  }, [])

  return (
    <>
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between transition-transform duration-200"
        style={{
          padding: '10px 32px',
          borderBottom: `1px solid ${theme.border}`,
          backgroundColor: theme.bg,
          transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)',
        }}
      >
        <Link
          href="/app"
          aria-label="Voltar"
          className="transition-colors active:scale-95"
          style={{ color: theme.textSub }}
        >
          <FiChevronLeft size={22} />
        </Link>

        <span
          className="absolute inset-x-0 text-center text-xs font-semibold pointer-events-none"
          style={{ color: isPreviewMode ? theme.chord : theme.textSub }}
        >
          {isPreviewMode ? 'Preview' : 'MODO EDIÇÃO'}
        </span>

        <div className="text-[10px]">
          {isSaving && (
            <span style={{ color: theme.textDim }}>salvando…</span>
          )}
          {!isSaving && hasUnsavedChanges && (
            <span style={{ color: '#f97316' }}>alterações não salvas</span>
          )}
        </div>
      </header>

      {isPreviewMode ? (
        <CifraViewClient
          id={props.mode === 'edit' ? props.initialData.id : 'preview'}
          title={title || 'Sem título'}
          artist={artist}
          keyName={key}
          capo={capo}
          content={content}
          isOwner={false}
          authorUsername=""
          isPreview
          hideHeader
          topOffset={headerHeight}
          onExitPreview={() => setIsPreviewMode(false)}
          onSave={handleSave}
          isSaving={isSaving}
        />
      ) : (
        <div className="min-h-screen transition-colors duration-150" style={{ backgroundColor: theme.bg }}>
          <div style={{ height: `${headerHeight}px` }} />

          <div className="max-w-4xl mx-auto w-full">
            <div style={{ padding: '32px 32px 24px' }}>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Título da música"
                className="w-full bg-transparent text-2xl font-bold leading-tight focus:outline-none placeholder-[#3a3f52]"
                style={{ color: theme.textPrimary }}
              />

              <input
                value={artist}
                onChange={e => setArtist(e.target.value)}
                placeholder="Artista"
                className="mt-1.5 w-full bg-transparent text-base font-semibold focus:outline-none"
                style={{ color: artist ? theme.chord : theme.textDim }}
              />

              {key && (
                <div className="mt-3 text-sm" style={{ color: theme.textSub }}>
                  Tom: <span style={{ color: theme.chord, fontWeight: 700 }}>{key}</span>
                </div>
              )}
            </div>

            <div style={{ paddingBottom: toolbarVisible ? '160px' : '80px' }}>
              <CifraEditor
                value={content}
                isDark={isDark}
                fontSize={fontSize}
                onChange={setContent}
                onViewReady={view => { editorViewRef.current = view }}
              />
            </div>
          </div>

          <EditorToolbar onInsert={handleInsert} visible={toolbarVisible} />

          <EditorFabGroup
            isSaving={isSaving}
            isPublic={isPublic}
            toolbarVisible={toolbarVisible}
            fontSize={fontSize}
            keyName={key}
            onSave={handleSave}
            onTogglePreview={() => setIsPreviewMode(true)}
            onTogglePublic={() => setIsPublic(p => !p)}
            onToggleChordMode={() => setToolbarVisible(v => !v)}
            onFontSizeChange={setFontSize}
            onKeyChange={setKey}
          />
        </div>
      )}
    </>
  )
}
