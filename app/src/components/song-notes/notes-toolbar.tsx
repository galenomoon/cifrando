import type { Editor } from '@tiptap/react'
import { useEditorState } from '@tiptap/react'
import { Bold, Heading2, Highlighter, Italic, List, ListChecks, ListOrdered, Palette, RemoveFormatting, Strikethrough, Underline } from 'lucide-react'
import { NOTE_HIGHLIGHT_COLORS, NOTE_TEXT_COLORS } from '../../constants/note-colors'
import { NotesColorMenu } from './notes-color-menu'
import { NotesToolbarButton } from './notes-toolbar-button'

type NotesToolbarProps = {
  editor: Editor
}

export function NotesToolbar({ editor }: NotesToolbarProps) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      isBold: current.isActive('bold'),
      isItalic: current.isActive('italic'),
      isUnderline: current.isActive('underline'),
      isStrike: current.isActive('strike'),
      isHeading: current.isActive('heading', { level: 2 }),
      isBulletList: current.isActive('bulletList'),
      isOrderedList: current.isActive('orderedList'),
      isTaskList: current.isActive('taskList'),
      textColor: (current.getAttributes('textStyle').color as string | undefined) ?? null,
      highlightColor: current.isActive('highlight') ? ((current.getAttributes('highlight').color as string | undefined) ?? 'var(--color-highlight-yellow)') : null,
    }),
  })

  function pickTextColor(color: string | null) {
    if (!color) return editor.chain().focus().unsetColor().run()
    editor.chain().focus().setColor(color).run()
  }

  function pickHighlightColor(color: string | null) {
    if (!color) return editor.chain().focus().unsetHighlight().run()
    editor.chain().focus().setHighlight({ color }).run()
  }

  return (
    <div role="toolbar" aria-label="Formatação das notas" className="mb-2 flex flex-wrap items-center gap-0.5 border-b border-border pb-1.5">
      <NotesToolbarButton icon={Bold} label="Negrito (Cmd+B)" isActive={state.isBold} onPress={() => editor.chain().focus().toggleBold().run()} />
      <NotesToolbarButton icon={Italic} label="Itálico (Cmd+I)" isActive={state.isItalic} onPress={() => editor.chain().focus().toggleItalic().run()} />
      <NotesToolbarButton icon={Underline} label="Sublinhado (Cmd+U)" isActive={state.isUnderline} onPress={() => editor.chain().focus().toggleUnderline().run()} />
      <NotesToolbarButton icon={Strikethrough} label="Riscado" isActive={state.isStrike} onPress={() => editor.chain().focus().toggleStrike().run()} />
      <NotesColorMenu icon={Highlighter} label="Destaque" colors={NOTE_HIGHLIGHT_COLORS} activeColor={state.highlightColor} swatchKind="highlight" onPick={pickHighlightColor} />
      <NotesColorMenu icon={Palette} label="Cor do texto" colors={NOTE_TEXT_COLORS} activeColor={state.textColor} swatchKind="text" onPick={pickTextColor} />
      <NotesToolbarButton icon={Heading2} label="Título" isActive={state.isHeading} onPress={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
      <NotesToolbarButton icon={List} label="Lista" isActive={state.isBulletList} onPress={() => editor.chain().focus().toggleBulletList().run()} />
      <NotesToolbarButton icon={ListOrdered} label="Lista numerada" isActive={state.isOrderedList} onPress={() => editor.chain().focus().toggleOrderedList().run()} />
      <NotesToolbarButton icon={ListChecks} label="Checklist" isActive={state.isTaskList} onPress={() => editor.chain().focus().toggleTaskList().run()} />
      <NotesToolbarButton icon={RemoveFormatting} label="Limpar formatação" onPress={() => editor.chain().focus().unsetAllMarks().clearNodes().run()} />
    </div>
  )
}
