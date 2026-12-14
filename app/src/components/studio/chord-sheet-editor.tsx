import { autocompletion } from '@codemirror/autocomplete'
import { classifyLine } from '@cifrando/core'
import type { LineType } from '@cifrando/core'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { EditorState, RangeSetBuilder } from '@codemirror/state'
import { Decoration, EditorView, ViewPlugin, keymap } from '@codemirror/view'
import type { DecorationSet, ViewUpdate } from '@codemirror/view'
import { useEffect, useImperativeHandle, useRef } from 'react'
import type { Ref } from 'react'
import { completeSectionSnippet } from './complete-section-snippet'
import { ghostSuggestions } from './ghost-suggestion'
import type { SuggestContinuation } from './ghost-suggestion'

export type ChordSheetEditorHandle = {
  insertText: (text: string) => void
}

type ChordSheetEditorProps = {
  initialContent: string
  onChange: (content: string) => void
  suggestContinuation: SuggestContinuation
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
  '.cm-ghost-suggestion': { color: 'var(--color-text-faint)', opacity: '0.75', cursor: 'pointer', fontWeight: 'normal' },
  '.cm-ghost-hint': {
    marginLeft: '8px',
    padding: '0 5px',
    border: '1px solid var(--color-border)',
    borderRadius: '4px',
    fontFamily: 'var(--font-sans)',
    fontSize: '10.5px',
    verticalAlign: '2px',
  },
  '.cm-tooltip.cm-tooltip-autocomplete': {
    backgroundColor: 'var(--color-surface-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgb(0 0 0 / 0.4)',
  },
  '.cm-tooltip-autocomplete > ul': { fontFamily: 'var(--font-mono)', maxHeight: '220px' },
  '.cm-tooltip-autocomplete > ul > li': { padding: '6px 12px', color: 'var(--color-text-muted)', fontSize: '13px' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: 'var(--color-surface-hover)', color: 'var(--color-accent)' },
})

export function ChordSheetEditor({ initialContent, onChange, suggestContinuation, editorRef }: ChordSheetEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const suggestContinuationRef = useRef(suggestContinuation)
  const initialContentRef = useRef(initialContent)

  useEffect(() => {
    onChangeRef.current = onChange
    suggestContinuationRef.current = suggestContinuation
  })

  useEffect(() => {
    const view = new EditorView({
      parent: hostRef.current as HTMLDivElement,
      state: EditorState.create({
        doc: initialContentRef.current,
        extensions: [
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          lineHighlighter,
          autocompletion({ override: [completeSectionSnippet], icons: false }),
          ghostSuggestions(() => suggestContinuationRef.current),
          EditorView.lineWrapping,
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
