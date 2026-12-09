import { Highlight } from '@tiptap/extension-highlight'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { Color, TextStyle } from '@tiptap/extension-text-style'
import { Placeholder } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { useCallback, useEffect, useRef } from 'react'
import { saveSongNote } from '../../database/song-notes-repository'
import { NotesToolbar } from './notes-toolbar'

type SongNotesEditorProps = {
  songId: string
  content: string
}

const SAVE_DELAY_IN_MILLISECONDS = 400
const PLACEHOLDER = 'Notas da música: quem começa, andamento, dinâmica, lembretes… Use **negrito**, ==destaque==, - listas, [ ] checklist.'

function SongNotesEditor({ songId, content }: SongNotesEditorProps) {
  const pendingSaveRef = useRef<{ timer: number; html: string } | null>(null)

  const flushPendingSave = useCallback(() => {
    const pending = pendingSaveRef.current
    if (!pending) return
    window.clearTimeout(pending.timer)
    pendingSaveRef.current = null
    saveSongNote(songId, pending.html).catch(() => undefined)
  }, [songId])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, autolink: true } }),
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: PLACEHOLDER }),
    ],
    content,
    editorProps: { attributes: { 'aria-label': 'Notas da música', role: 'textbox', 'aria-multiline': 'true' } },
    onUpdate: ({ editor: current }) => {
      if (pendingSaveRef.current) window.clearTimeout(pendingSaveRef.current.timer)
      const html = current.isEmpty ? '' : current.getHTML()
      pendingSaveRef.current = { html, timer: window.setTimeout(flushPendingSave, SAVE_DELAY_IN_MILLISECONDS) }
    },
    onBlur: flushPendingSave,
  })

  useEffect(() => flushPendingSave, [flushPendingSave])

  useEffect(() => {
    if (!editor || editor.isDestroyed || editor.isFocused || pendingSaveRef.current) return
    const currentHtml = editor.isEmpty ? '' : editor.getHTML()
    if (currentHtml === content) return
    editor.commands.setContent(content, { emitUpdate: false })
  }, [editor, content])

  if (!editor) return null
  return (
    <div className="song-notes">
      <NotesToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )
}

export default SongNotesEditor
