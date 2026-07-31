'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { CifraEditor } from './cifra-editor'
import { EditorToolbar } from './editor-toolbar'
import { CifraViewClient } from '@/app/app/[id]/_components/cifra-view-client'
import { useScrollDirection } from '@/hooks/use-scroll-direction'
import type { EditorView } from '@codemirror/view'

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

  const [title, setTitle] = useState(initial?.title ?? '')
  const [artist, setArtist] = useState(initial?.artist ?? '')
  const [key, setKey] = useState(initial?.key ?? '')
  const [capo, setCapo] = useState(initial?.capo ?? 0)
  const [isPublic, setIsPublic] = useState(initial?.isPublic ?? false)
  const [content, setContent] = useState(initial?.content ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [toolbarVisible, setToolbarVisible] = useState(true)
  const [fontSize, setFontSize] = useState(15)
  const [isPreviewMode, setIsPreviewMode] = useState(false)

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

  if (isPreviewMode) {
    return (
      <>
        <div className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-5 py-2 bg-[#0f1117] border-b border-[#2a2e3d]">
          <span className="text-[#e8b84a] text-xs font-semibold">Preview</span>
          <span className="text-[#545870] text-xs">— alterações não salvas</span>
          <button
            onClick={() => setIsPreviewMode(false)}
            className="ml-auto text-xs text-[#545870] hover:text-[#c8cdd6] transition-colors"
          >
            ← Editar
          </button>
        </div>
        <div style={{ paddingTop: '40px' }}>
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
          />
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f1117]">
      <div style={{ height: `${headerHeight}px` }} />
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-10 border-b border-[#2a2e3d] px-5 py-3.5 flex items-center justify-between bg-[#0f1117] transition-transform duration-200"
        style={{ transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)' }}
      >
        <Link
          href="/app"
          className="text-[#545870] text-xs hover:text-[#c8cdd6] transition-colors"
        >
          ← Voltar
        </Link>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setFontSize(s => Math.max(11, s - 1))}
              className="text-[#545870] hover:text-[#c8cdd6] transition-colors px-1.5 py-1 text-[10px]"
              title="Diminuir fonte"
            >
              A−
            </button>
            <button
              onClick={() => setFontSize(s => Math.min(24, s + 1))}
              className="text-[#545870] hover:text-[#c8cdd6] transition-colors px-1.5 py-1 text-xs"
              title="Aumentar fonte"
            >
              A+
            </button>
          </div>
          <button
            onClick={() => setToolbarVisible(v => !v)}
            className={`text-[10px] tracking-widest uppercase px-2 py-1 rounded-sm border transition-colors ${
              toolbarVisible
                ? 'border-[#e8b84a] text-[#e8b84a]'
                : 'border-[#2a2e3d] text-[#545870] hover:border-[#3a3f52]'
            }`}
          >
            Acorde
          </button>
          <button
            onClick={() => setIsPublic(p => !p)}
            className="text-[#545870] text-[10px] tracking-wide hover:text-[#c8cdd6] transition-colors"
          >
            {isPublic ? 'público' : 'privado'}
          </button>
          <button
            onClick={() => setIsPreviewMode(true)}
            className="text-[#545870] text-[10px] tracking-wide hover:text-[#c8cdd6] transition-colors"
          >
            Visualizar
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-[#e8b84a] text-[#0f1117] px-4 py-1.5 text-xs font-semibold rounded-sm hover:bg-[#d4a53e] transition-colors disabled:opacity-50"
          >
            {isSaving ? '...' : 'Salvar'}
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto w-full">
        <div className="border-b border-[#2a2e3d] px-5 py-3 space-y-2 shrink-0">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Título da música"
            className="w-full bg-transparent text-[#c8cdd6] text-sm placeholder-[#545870] focus:outline-none"
          />
          <div className="flex items-center gap-4">
            <input
              value={artist}
              onChange={e => setArtist(e.target.value)}
              placeholder="Artista"
              className="flex-1 bg-transparent text-[#545870] text-xs placeholder-[#3a3f52] focus:outline-none"
            />
            <div className="flex items-center gap-3 shrink-0">
              <input
                value={key}
                onChange={e => setKey(e.target.value)}
                placeholder="Tom"
                className="w-10 bg-transparent text-[#e8b84a] text-xs text-center placeholder-[#3a3f52] focus:outline-none border-b border-[#2a2e3d] pb-0.5 focus:border-[#e8b84a] transition-colors"
              />
              <div className="flex items-center gap-1">
                <span className="text-[#3a3f52] text-[10px]">capo</span>
                <button
                  onClick={() => setCapo(c => Math.max(0, c - 1))}
                  className="text-[#545870] text-xs w-5 text-center hover:text-[#c8cdd6] transition-colors"
                >
                  −
                </button>
                <span className="text-[#c8cdd6] text-xs w-4 text-center">{capo}</span>
                <button
                  onClick={() => setCapo(c => Math.min(12, c + 1))}
                  className="text-[#545870] text-xs w-5 text-center hover:text-[#c8cdd6] transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        <div style={{ paddingBottom: toolbarVisible ? '160px' : '24px' }}>
          <CifraEditor
            value={content}
            fontSize={fontSize}
            onChange={setContent}
            onViewReady={view => { editorViewRef.current = view }}
          />
        </div>
      </div>

      <EditorToolbar onInsert={handleInsert} visible={toolbarVisible} />
    </div>
  )
}
