import { ArrowLeft, RotateCcw } from 'lucide-react'
import { canPublishSong, resolveAutomaticKey, suggestSheetContinuation } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { SegmentedControl } from '../../components/segmented-control'
import { SongSheet } from '../../components/song-viewer/song-sheet'
import { ChordKeyboard } from '../../components/studio/chord-keyboard'
import { ChordSheetEditor } from '../../components/studio/chord-sheet-editor'
import type { ChordSheetEditorHandle } from '../../components/studio/chord-sheet-editor'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { findSongById } from '../../database/songs-repository'
import { findUnsavedComposition, snapshotSongVersion } from '../../database/studio-repository'
import { useDebouncedSongDraft } from '../../hooks/use-debounced-song-draft'
import { useLibraryChordModel } from '../../hooks/use-library-chord-model'
import { useSheetSuggestions } from '../../hooks/use-sheet-suggestions'
import { useRegisterTab } from '../../hooks/use-register-tab'
import { KeyField } from './_components/key-field'
import { SharingButton } from './_components/sharing-button'
import { SuggestionsToggle } from './_components/suggestions-toggle'
import { VersionsDialog } from './_components/versions-dialog'

type MobilePane = 'edit' | 'read'

const MOBILE_PANE_OPTIONS: { value: MobilePane; label: string }[] = [
  { value: 'edit', label: 'Editar' },
  { value: 'read', label: 'Ler' },
]

const FIELD_CLASS_NAME = 'min-w-0 rounded bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-accent'

export function EstudioPage() {
  const { songId = '' } = useParams()
  const song = useLiveQuery(async () => (await findSongById(songId)) ?? findUnsavedComposition(songId) ?? null, [songId])
  const [draftContent, setDraftContent] = useState<string | null>(null)
  const [draftKey, setDraftKey] = useState<string | null>(null)
  const [editorGeneration, setEditorGeneration] = useState(0)
  const [mobilePane, setMobilePane] = useState<MobilePane>('edit')
  const [isShowingVersions, setIsShowingVersions] = useState(false)
  const editorRef = useRef<ChordSheetEditorHandle>(null)
  const scheduleDraft = useDebouncedSongDraft(songId)
  const chordModel = useLibraryChordModel()
  const areSuggestionsEnabled = useSheetSuggestions()
  useRegisterTab(song === null ? null : song ? `${song.title} · editando` : 'Estúdio')

  useEffect(() => {
    snapshotSongVersion(songId, 'session')
  }, [songId])

  if (song === undefined) return null
  if (song === null) return <EmptyState title="Música não encontrada" description="Ela pode ter sido removida da biblioteca." />
  const content = draftContent ?? song.content
  const originalKey = draftKey ?? song.originalKey
  const isUnsaved = findUnsavedComposition(song.id) !== undefined

  function changeContent(nextContent: string) {
    setDraftContent(nextContent)
    const automaticKey = resolveAutomaticKey(originalKey, content, nextContent)
    if (automaticKey === null) return scheduleDraft({ content: nextContent })
    setDraftKey(automaticKey)
    scheduleDraft({ content: nextContent, originalKey: automaticKey })
  }

  function changeKey(nextKey: string) {
    setDraftKey(nextKey)
    scheduleDraft({ originalKey: nextKey })
  }

  function reloadAfterRestore(restoredContent: string) {
    setDraftContent(restoredContent)
    setEditorGeneration(current => current + 1)
    setIsShowingVersions(false)
  }

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b border-border bg-surface px-4 py-2 md:px-10">
        <Link to={`/musica/${song.id}`} aria-label="Voltar para a música" className="grid size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text">
          <ArrowLeft size={18} strokeWidth={ICON_STROKE_WIDTH} />
        </Link>
        <div className="flex min-w-[160px] flex-1 flex-col">
          <input aria-label="Título" defaultValue={song.title} onChange={event => scheduleDraft({ title: event.target.value.trim() || 'Sem título' })} className={`${FIELD_CLASS_NAME} text-[18px] font-semibold tracking-tight`} />
          <span className="flex items-center gap-2 text-[12.5px] text-text-faint">
            <input aria-label="Artista" defaultValue={song.artist} onChange={event => scheduleDraft({ artist: event.target.value })} className={`${FIELD_CLASS_NAME} w-40`} />
            <span>·</span>
            <KeyField value={originalKey} content={content} className={FIELD_CLASS_NAME} onChange={changeKey} />
          </span>
        </div>
        {isUnsaved && <span className="text-[12px] text-text-faint">Rascunho: entra na biblioteca quando você editar</span>}
        {!isUnsaved && <span className="text-[12px] text-text-faint">Salvo neste aparelho</span>}
        <SuggestionsToggle />
        {!isUnsaved && canPublishSong(song.origin) && <SharingButton song={song} />}
        {!isUnsaved && (
          <button type="button" onClick={() => setIsShowingVersions(true)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text">
            <RotateCcw size={15} strokeWidth={ICON_STROKE_WIDTH} />
            Versões
          </button>
        )}
        <div className="w-full md:hidden">
          <SegmentedControl label="Editar ou ler" options={MOBILE_PANE_OPTIONS} value={mobilePane} onChange={setMobilePane} />
        </div>
      </header>
      {song.forkOfId && (
        <p className="px-4 pt-2.5 text-[12.5px] text-text-faint md:px-10">
          Sua versão. A original do Cifra Club continua igual na biblioteca.
        </p>
      )}
      <div className="flex-1 px-4 md:px-10">
        <section aria-label="Editor" className={`min-w-0 ${mobilePane === 'read' ? 'hidden md:block' : ''}`}>
          <ChordSheetEditor
            key={editorGeneration}
            initialContent={content}
            onChange={changeContent}
            suggestContinuation={(sheet, cursorOffset) => (areSuggestionsEnabled ? suggestSheetContinuation({ content: sheet, cursorOffset, key: originalKey, model: chordModel }) : null)}
            editorRef={editorRef}
          />
        </section>
        {mobilePane === 'read' && (
          <section aria-label="Prévia" className="min-w-0 md:hidden">
            <SongSheet content={content} renderOptions={{ semitones: 0, useFlats: false, simplify: false }} fontSize={15} columns="one" onChordSelect={() => undefined} />
          </section>
        )}
      </div>
      {mobilePane === 'edit' && (
        <div className="sticky bottom-0">
          <ChordKeyboard onInsert={text => editorRef.current?.insertText(text)} />
        </div>
      )}
      {isShowingVersions && <VersionsDialog songId={song.id} onRestored={reloadAfterRestore} onClose={() => setIsShowingVersions(false)} />}
    </div>
  )
}
