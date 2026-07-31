'use client'

import { useEffect, useRef } from 'react'
import { EditorView, Decoration, ViewPlugin, keymap, type DecorationSet } from '@codemirror/view'
import { EditorState, Compartment, type Range } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import type { ViewUpdate } from '@codemirror/view'
import { classifyLine, CM_LINE_CLASS, CM_LINE_THEME_RULES } from '@/lib/cifra'

const chordLineDeco   = Decoration.line({ class: CM_LINE_CLASS.chord! })
const sectionLineDeco = Decoration.line({ class: CM_LINE_CLASS.section! })
const tabLineDeco     = Decoration.line({ class: CM_LINE_CLASS.tab! })
const commentLineDeco = Decoration.line({ class: CM_LINE_CLASS.comment! })
const chordMarkDeco   = Decoration.mark({ class: CM_LINE_CLASS.chord! })

function buildLineDecorations(view: EditorView): DecorationSet {
  const decorations: Range<Decoration>[] = []
  for (const { from, to } of view.visibleRanges) {
    let pos = from
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos)
      const type = classifyLine(line.text)
      if (type === 'chord')        decorations.push(chordLineDeco.range(line.from))
      else if (type === 'section') decorations.push(sectionLineDeco.range(line.from))
      else if (type === 'tab')     decorations.push(tabLineDeco.range(line.from))
      else if (type === 'comment') decorations.push(commentLineDeco.range(line.from))
      else if (type === 'chord-annotation') {
        const open  = line.text.indexOf('(')
        const close = line.text.lastIndexOf(')')
        if (open !== -1 && close > open) {
          decorations.push(chordMarkDeco.range(line.from + open + 1, line.from + close))
        }
      }
      pos = line.to + 1
    }
  }
  return Decoration.set(decorations)
}

const lineHighlightPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet
    constructor(view: EditorView) {
      this.decorations = buildLineDecorations(view)
    }
    update(update: ViewUpdate) {
      if (!update.docChanged && !update.viewportChanged) return
      this.decorations = buildLineDecorations(update.view)
    }
  },
  { decorations: v => v.decorations }
)

function buildStaticTheme() {
  return EditorView.theme({
    '&': { backgroundColor: 'transparent' },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono), monospace',
      lineHeight: '1.8',
      overflow: 'visible',
    },
    '.cm-content': {
      caretColor: '#e8b84a',
      padding: '20px 28px',
    },
    '.cm-cursor': {
      borderLeftColor: '#e8b84a',
      borderLeftWidth: '2px',
    },
    '&.cm-focused': { outline: 'none' },
    '.cm-line': { color: '#c8cdd6', padding: '0' },
    '.cm-selectionBackground': {
      backgroundColor: 'rgba(232, 184, 74, 0.15) !important',
    },
    '&.cm-focused .cm-selectionBackground': {
      backgroundColor: 'rgba(232, 184, 74, 0.2) !important',
    },
    '.cm-gutters': { display: 'none' },
    ...CM_LINE_THEME_RULES,
  })
}

function buildFontSizeTheme(fontSize: number) {
  return EditorView.theme({ '&': { fontSize: `${fontSize}px` } })
}

type Props = {
  value: string
  fontSize?: number
  onChange: (value: string) => void
  onViewReady: (view: EditorView) => void
}

export function CifraEditor({ value, fontSize = 15, onChange, onViewReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const fontSizeCompartment = useRef(new Compartment())
  onChangeRef.current = onChange

  useEffect(() => {
    if (!containerRef.current) return

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.updateListener.of((update: ViewUpdate) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString())
            }
          }),
          lineHighlightPlugin,
          buildStaticTheme(),
          fontSizeCompartment.current.of(buildFontSizeTheme(fontSize)),
          EditorView.lineWrapping,
        ],
      }),
      parent: containerRef.current,
    })

    viewRef.current = view
    onViewReady(view)

    return () => {
      view.destroy()
      viewRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: fontSizeCompartment.current.reconfigure(buildFontSizeTheme(fontSize)),
    })
  }, [fontSize])

  return <div ref={containerRef} className="min-h-[50vh]" />
}
