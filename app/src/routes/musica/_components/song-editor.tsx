import { BookOpen, RotateCcw } from 'lucide-react'
import { canManageSongSharing, resolveAutomaticKey, suggestSheetContinuation } from '@cifrando/core'
import { useEffect, useRef, useState } from 'react'
import { ChordKeyboard } from '../../../components/studio/chord-keyboard'
import { ChordSheetEditor } from '../../../components/studio/chord-sheet-editor'
import type { ChordSheetEditorHandle } from '../../../components/studio/chord-sheet-editor'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { LibrarySong } from '../../../database/library-song'
import { findUnsavedComposition, snapshotSongVersion } from '../../../database/studio-repository'
import { useDebouncedSongDraft } from '../../../hooks/use-debounced-song-draft'
import { useLibraryChordModel } from '../../../hooks/use-library-chord-model'
import { useSheetSuggestions } from '../../../hooks/use-sheet-suggestions'
import { KeyField } from './key-field'
import { SharingButton } from './sharing-button'
import { SuggestionsToggle } from './suggestions-toggle'
import { VersionsDialog } from './versions-dialog'

type SongEditorProps = {
  song: LibrarySong
  onRead: () => void
}

const FIELD_CLASS_NAME = 'min-w-0 rounded bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-accent'

export function SongEditor({ song, onRead }: SongEditorProps) {
  const songId = song.id
  const [draftContent, setDraftContent] = useState<string | null>(null)
  const [draftKey, setDraftKey] = useState<string | null>(null)
  const [editorGeneration, setEditorGeneration] = useState(0)
  const [isShowingVersions, setIsShowingVersions] = useState(false)
  const editorRef = useRef<ChordSheetEditorHandle>(null)
  const scheduleDraft = useDebouncedSongDraft(songId)
  const chordModel = useLibraryChordModel()
  const areSuggestionsEnabled = useSheetSuggestions()

  useEffect(() => {
    snapshotSongVersion(songId, 'session').catch(() => undefined)
  }, [songId])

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
        <button
          type="button"
          onClick={onRead}
          aria-label="Ler"
          title="Ler (⌘E)"
          className="flex h-9 items-center gap-1.5 rounded-lg bg-surface-hover px-3 text-[13px] font-medium text-text hover:bg-surface-active"
        >
          <BookOpen size={15} strokeWidth={ICON_STROKE_WIDTH} />
          Ler
        </button>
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
        {!isUnsaved && canManageSongSharing(song) && <SharingButton song={song} />}
        {!isUnsaved && (
          <button type="button" onClick={() => setIsShowingVersions(true)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text">
            <RotateCcw size={15} strokeWidth={ICON_STROKE_WIDTH} />
            Versões
          </button>
        )}
      </header>
      {song.authorUsername && (
        <p className="px-4 pt-2.5 text-[12.5px] text-text-faint md:px-10">
          Cifra de @{song.authorUsername}. Você também pode editar, e as mudanças chegam para quem escreveu.
        </p>
      )}
      {song.forkOfId && (
        <p className="px-4 pt-2.5 text-[12.5px] text-text-faint md:px-10">
          Sua versão. A original do Cifra Club continua igual na biblioteca.
        </p>
      )}
      <div className="flex-1 px-4 md:px-10">
        <section aria-label="Editor" className="min-w-0">
          <ChordSheetEditor
            key={editorGeneration}
            initialContent={content}
            onChange={changeContent}
            suggestContinuation={(sheet, cursorOffset) => (areSuggestionsEnabled ? suggestSheetContinuation({ content: sheet, cursorOffset, key: originalKey, model: chordModel }) : null)}
            editorRef={editorRef}
          />
        </section>
      </div>
      <div className="sticky bottom-0">
        <ChordKeyboard onInsert={text => editorRef.current?.insertText(text)} />
      </div>
      {isShowingVersions && <VersionsDialog songId={song.id} onRestored={reloadAfterRestore} onClose={() => setIsShowingVersions(false)} />}
    </div>
  )
}
