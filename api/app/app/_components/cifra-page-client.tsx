'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import type { ChangeEvent } from 'react'
import { useRouter } from 'next/navigation'
import { FiChevronLeft, FiSave, FiLink } from 'react-icons/fi'
import { FormInput } from '@/components/form-input'
import { FormButton } from '@/components/form-button'
import { toast } from 'sonner'
import { CifraEditor } from './cifra-editor'
import { EditorToolbar } from './editor-toolbar'
import { EditorFabGroup } from './editor-fab-group'
import { useScrollDirection } from '@/hooks/use-scroll-direction'
import { useViewerTheme } from '@/hooks/use-viewer-theme'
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

type SlugStatus = 'idle' | 'checking' | 'available' | 'taken'

type CifraData = {
  id: string
  title: string
  artist: string
  key: string
  capo: number
  isPublic: boolean
  slug: string
  content: string
}

type Props =
  | { mode: 'new'; defaultIsDark?: boolean; fromCifraClub?: boolean }
  | { mode: 'edit'; initialData: CifraData; defaultIsDark?: boolean; fromCifraClub?: boolean }

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function CifraPageClient(props: Props) {
  const router = useRouter()
  const editorViewRef = useRef<EditorView | null>(null)

  const initial = props.mode === 'edit' ? props.initialData : null

  const [isDark] = useViewerTheme(props.defaultIsDark ?? true)
  const [title, setTitle] = useState(initial?.title ?? '')
  const [artist, setArtist] = useState(initial?.artist ?? '')
  const [key, setKey] = useState(initial?.key ?? '')
  const [capo] = useState(initial?.capo ?? 0)
  const [isPublic, setIsPublic] = useState(initial?.isPublic ?? false)
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [slugStatus, setSlugStatus] = useState<SlugStatus>('idle')
  const [content, setContent] = useState(initial?.content ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [toolbarVisible, setToolbarVisible] = useState(false)
  const [fontSize, setFontSize] = useState(13)
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)
  const [showSlugModal, setShowSlugModal] = useState(false)

  const slugTouched = useRef(false)
  const slugCheckTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  const theme = isDark ? DARK : LIGHT

  const scrollDirection = useScrollDirection()
  const headerRef = useRef<HTMLDivElement>(null)
  const [headerHeight, setHeaderHeight] = useState(50)

  const backHref = props.mode === 'edit' ? `/app/${props.initialData.id}` : '/app/cifras'

  const savedStateRef = useRef({
    title: initial?.title ?? '',
    artist: initial?.artist ?? '',
    key: initial?.key ?? '',
    isPublic: initial?.isPublic ?? false,
    slug: initial?.slug ?? '',
    content: initial?.content ?? '',
  })

  useEffect(() => {
    if (props.mode !== 'new' || !props.fromCifraClub) return

    const raw = sessionStorage.getItem('cifraclub_import')
    if (!raw) return

    sessionStorage.removeItem('cifraclub_import')

    try {
      const imported = JSON.parse(raw) as { title?: string; artist?: string; key?: string; content?: string }
      if (imported.title) setTitle(imported.title)
      if (imported.artist) setArtist(imported.artist)
      if (imported.key) setKey(imported.key)
      if (imported.content) setContent(imported.content)
    } catch {
    }
  }, [])

  const hasUnsavedChanges =
    title !== savedStateRef.current.title ||
    artist !== savedStateRef.current.artist ||
    key !== savedStateRef.current.key ||
    isPublic !== savedStateRef.current.isPublic ||
    slug !== savedStateRef.current.slug ||
    content !== savedStateRef.current.content

  function scheduleSlugCheck(value: string) {
    if (slugCheckTimeout.current) clearTimeout(slugCheckTimeout.current)
    if (!value) { setSlugStatus('idle'); return }
    setSlugStatus('checking')
    slugCheckTimeout.current = setTimeout(async () => {
      try {
        const excludeId = props.mode === 'edit' ? props.initialData.id : undefined
        const params = new URLSearchParams({ slug: value })
        if (excludeId) params.set('excludeId', excludeId)
        const res = await fetch(`/api/cifras/check-slug?${params}`)
        const data = await res.json()
        setSlugStatus(data.available ? 'available' : 'taken')
      } catch {
        setSlugStatus('idle')
      }
    }, 500)
  }

  function handleSlugChange(e: ChangeEvent<HTMLInputElement>) {
    const sanitized = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-')
    slugTouched.current = true
    setSlug(sanitized)
    scheduleSlugCheck(sanitized)
  }

  useEffect(() => {
    if (slugTouched.current || !title) return
    const generated = slugifyTitle(title)
    setSlug(generated)
    scheduleSlugCheck(generated)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title])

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
          body: JSON.stringify({ title: title || 'Sem título', content, artist, key, capo, isPublic, slug: slug || undefined }),
        })
        if (!res.ok) {
          const data = await res.json()
          toast.error(data.error ?? 'Erro ao salvar')
          return
        }
        const { cifra } = await res.json()
        router.push(`/app/${cifra.id}`)
        return
      }

      const res = await fetch(`/api/cifras/${props.initialData.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, artist, key, capo, isPublic, slug }),
      })
      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error ?? 'Erro ao salvar')
        return
      }
      savedStateRef.current = { title, artist, key, isPublic, slug, content }
      router.push(`/app/${props.initialData.id}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleBack = () => {
    if (!hasUnsavedChanges) {
      router.push(backHref)
      return
    }
    setShowUnsavedDialog(true)
  }

  const handleSaveAndExit = async () => {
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
          body: JSON.stringify({ title: title || 'Sem título', content, artist, key, capo, isPublic, slug: slug || undefined }),
        })
        if (!res.ok) {
          const data = await res.json()
          toast.error(data.error ?? 'Erro ao salvar')
          return
        }
      } else {
        const res = await fetch(`/api/cifras/${props.initialData.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, content, artist, key, capo, isPublic, slug }),
        })
        if (!res.ok) {
          const data = await res.json()
          toast.error(data.error ?? 'Erro ao salvar')
          return
        }
      }
      router.push('/app/cifras')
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
          padding: '10px 16px',
          borderBottom: `1px solid ${theme.border}`,
          backgroundColor: theme.bg,
          transform: scrollDirection === 'down' ? 'translateY(-100%)' : 'translateY(0)',
        }}
      >
        <button
          onClick={handleBack}
          aria-label="Voltar"
          className="transition-colors active:scale-95"
          style={{ color: theme.textSub }}
        >
          <FiChevronLeft size={22} />
        </button>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full font-bold transition-all active:scale-95 touch-manipulation disabled:opacity-70"
          style={{ backgroundColor: '#2DDBFE' }}
        >
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#111111' }}
          >
            {isSaving ? (
              <div
                className="w-3.5 h-3.5 rounded-full border-2 animate-spin"
                style={{ borderColor: '#2DDBFE30', borderTopColor: '#2DDBFE' }}
              />
            ) : (
              <FiSave size={14} strokeWidth={2.5} style={{ color: '#2DDBFE' }} />
            )}
          </span>
          <span className="text-sm" style={{ color: '#111111' }}>
            {isSaving ? 'Salvando…' : 'Salvar'}
          </span>
        </button>
      </header>

      {showUnsavedDialog && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => { if (!isSaving) setShowUnsavedDialog(false) }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 space-y-3"
            style={{ backgroundColor: '#1a1e2b' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="pb-1">
              <h3 className="font-bold text-base" style={{ color: '#c8cdd6' }}>Alterações não salvas</h3>
              <p className="mt-1 text-sm" style={{ color: '#545870' }}>Se sair agora, suas alterações serão perdidas.</p>
            </div>
            <button
              onClick={handleSaveAndExit}
              disabled={isSaving}
              className="w-full py-3.5 rounded-2xl text-sm font-bold transition-all active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
              style={{ backgroundColor: '#2DDBFE', color: '#111111' }}
            >
              {isSaving && (
                <div
                  className="w-4 h-4 rounded-full border-2 animate-spin shrink-0"
                  style={{ borderColor: '#11111130', borderTopColor: '#111111' }}
                />
              )}
              {isSaving ? 'Salvando…' : 'Salvar e sair'}
            </button>
            <button
              onClick={() => router.push('/app/cifras')}
              disabled={isSaving}
              className="w-full py-3.5 rounded-2xl text-sm font-medium transition-all active:scale-[0.98] border disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'transparent', color: '#c8cdd6', borderColor: '#2a2e3d' }}
            >
              Sair sem salvar
            </button>
            <button
              onClick={() => setShowUnsavedDialog(false)}
              disabled={isSaving}
              className="w-full py-2 text-sm disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ color: '#545870' }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {showSlugModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => setShowSlugModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl p-6 space-y-4"
            style={{ backgroundColor: '#1a1e2b' }}
            onClick={e => e.stopPropagation()}
          >
            <h3 className="font-bold text-base" style={{ color: '#c8cdd6' }}>Link da cifra</h3>
            <div className="space-y-1">
              <FormInput
                icon={<FiLink size={16} />}
                value={slug}
                onChange={handleSlugChange}
                placeholder="meu-slug"
                autoFocus
              />
              {slugStatus === 'available' && (
                <p className="text-xs px-2" style={{ color: '#4ade80' }}>cifrando.app/{slug} ✓</p>
              )}
              {slugStatus === 'taken' && (
                <p className="text-xs px-2" style={{ color: '#e06c75' }}>cifrando.app/{slug} — já existe</p>
              )}
              {slugStatus === 'checking' && (
                <p className="text-xs px-2" style={{ color: '#545870' }}>Verificando…</p>
              )}
              {!slug && (
                <p className="text-xs px-2" style={{ color: '#545870' }}>cifrando.app/seu-slug-aqui</p>
              )}
            </div>
            <FormButton
              onClick={() => setShowSlugModal(false)}
              disabled={slugStatus === 'taken'}
            >
              Salvar
            </FormButton>
          </div>
        </div>
      )}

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
          toolbarVisible={toolbarVisible}
          fontSize={fontSize}
          keyName={key}
          onToggleChordMode={() => setToolbarVisible(v => !v)}
          onFontSizeChange={setFontSize}
          onKeyChange={setKey}
          onOpenSlugModal={() => setShowSlugModal(true)}
        />
      </div>
    </>
  )
}
