import { classifyLine } from '@cifrando/core'
import type { LineType } from '@cifrando/core'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { EditorState, RangeSetBuilder } from '@codemirror/state'
import { Decoration, EditorView, ViewPlugin, keymap } from '@codemirror/view'
import type { DecorationSet, ViewUpdate } from '@codemirror/view'
import { useEffect, useImperativeHandle, useRef } from 'react'
import type { Ref } from 'react'

export type ChordSheetEditorHandle = {
  insertText: (text: string) => void
}

type ChordSheetEditorProps = {
  initialContent: string
  onChange: (content: string) => void
  editorRef?: Ref<ChordSheetEditorHandle>
}

const LINE_CLASS_NAMES: Partial<Record<LineType, string>> = {
  chord: 'cm-chord-line',
  'chord-annotation': 'cm-chord-line',
  section: 'cm-section-line',
  tab: 'cm-tab-line',
  comment: 'cm-comment-line',
}

function buildLineDecorations(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>()
  for (const { from, to } of view.visibleRanges) {
    let position = from
    while (position <= to) {
      const line = view.state.doc.lineAt(position)
      const className = LINE_CLASS_NAMES[classifyLine(line.text)]
      if (className) builder.add(line.from, line.from, Decoration.line({ class: className }))
      position = line.to + 1
    }
  }
  return builder.finish()
}

const lineHighlighter = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet
    constructor(view: EditorView) {
      this.decorations = buildLineDecorations(view)
    }
    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) this.decorations = buildLineDecorations(update.view)
    }
  },
  { decorations: plugin => plugin.decorations },
)

const editorTheme = EditorView.theme({
  '&': { backgroundColor: 'transparent', color: 'var(--color-text)', fontSize: '15px', height: '100%' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.5' },
  '.cm-content': { caretColor: 'var(--color-accent)', padding: '20px 0 160px' },
  '.cm-cursor': { borderLeftColor: 'var(--color-accent)', borderLeftWidth: '2px' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { backgroundColor: 'color-mix(in oklab, var(--color-accent) 30%, transparent)' },
  '.cm-chord-line': { color: 'var(--color-accent)', fontWeight: '700' },
  '.cm-section-line': { color: 'var(--color-text-faint)', fontWeight: '700' },
  '.cm-tab-line': { color: 'var(--color-text-muted)' },
  '.cm-comment-line': { color: 'var(--color-text-faint)', fontStyle: 'italic' },
})

export function ChordSheetEditor({ initialContent, onChange, editorRef }: ChordSheetEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const initialContentRef = useRef(initialContent)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    if (!hostRef.current) return
    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: initialContentRef.current,
        extensions: [
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          lineHighlighter,
          editorTheme,
          EditorView.contentAttributes.of({ 'aria-label': 'Texto da cifra', spellcheck: 'false', autocapitalize: 'off' }),
          EditorView.updateListener.of(update => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString())
          }),
        ],
      }),
    })
    viewRef.current = view
    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, [])

  useImperativeHandle(editorRef, () => ({
    insertText(text: string) {
      const view = viewRef.current
      if (!view) return
      view.dispatch(view.state.replaceSelection(text))
      view.focus()
    },
  }))

  return <div ref={hostRef} className="h-full min-h-[60vh]" />
}
