'use client'

import { useEffect, useRef } from 'react'
import { EditorView, Decoration, ViewPlugin, keymap, type DecorationSet } from '@codemirror/view'
import { EditorState, Compartment, type Range } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import type { ViewUpdate } from '@codemirror/view'
import { autocompletion, type CompletionContext, type CompletionResult } from '@codemirror/autocomplete'
import { classifyLine, CM_LINE_CLASS, THEME_COLORS } from '@/lib/cifra'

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

function parseSectionBlocks(state: CompletionContext['state']): Map<string, string> {
  const blocks = new Map<string, string>()
  let currentHeader: string | null = null
  let currentLines: string[] = []

  function saveBlock() {
    if (currentHeader === null) return
    if (blocks.has(currentHeader)) return
    const trimmedBlock = currentLines.join('\n').trimEnd()
    blocks.set(currentHeader, currentHeader + '\n' + trimmedBlock)
  }

  for (let i = 1; i <= state.doc.lines; i++) {
    const text = state.doc.line(i).text
    const trimmed = text.trim()
    const isSection = trimmed.startsWith('[') && trimmed.endsWith(']') && trimmed.length > 2
    if (isSection) {
      saveBlock()
      currentHeader = trimmed
      currentLines = []
    } else if (currentHeader !== null) {
      currentLines.push(text)
    }
  }
  saveBlock()

  return blocks
}

function sectionCompletionSource(context: CompletionContext): CompletionResult | null {
  const { state, pos } = context
  const line = state.doc.lineAt(pos)
  const textBefore = state.sliceDoc(line.from, pos)
  if (!textBefore.match(/^\[([^\]]*)$/)) return null

  const from = line.from + textBefore.lastIndexOf('[')
  const blocks = parseSectionBlocks(state)
  if (blocks.size === 0) return null

  return {
    from,
    options: Array.from(blocks.entries()).map(([label, block]) => ({
      label,
      apply: block,
    })),
  }
}

const sectionAutocomplete = autocompletion({
  override: [sectionCompletionSource],
  activateOnTyping: true,
  defaultKeymap: true,
})

const autocompleteTheme = EditorView.theme({
  '.cm-tooltip.cm-tooltip-autocomplete': {
    backgroundColor: '#1a1e2b',
    border: '1px solid #2a2e3d',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
  },
  '.cm-tooltip-autocomplete > ul': {
    fontFamily: 'var(--font-mono), monospace',
    maxHeight: '200px',
  },
  '.cm-tooltip-autocomplete > ul > li': {
    padding: '8px 14px',
    color: '#c8cdd6',
    fontSize: '13px',
  },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: 'rgba(45,219,254,0.15)',
    color: '#2DDBFE',
  },
})

function buildColorTheme(isDark: boolean) {
  const colors = isDark ? THEME_COLORS.dark : THEME_COLORS.light
  const textColor = isDark ? '#c8cdd6' : '#111827'
  const caretColor = colors.chord

  return EditorView.theme({
    '&': { backgroundColor: 'transparent' },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono), monospace',
      lineHeight: '1.8',
      overflow: 'visible',
    },
    '.cm-content': {
      caretColor,
      padding: '0 32px',
    },
    '.cm-cursor': {
      borderLeftColor: caretColor,
      borderLeftWidth: '2px',
    },
    '&.cm-focused': { outline: 'none' },
    '.cm-line': { color: textColor, padding: '0' },
    '.cm-selectionBackground': {
      backgroundColor: 'rgba(232, 184, 74, 0.15) !important',
    },
    '&.cm-focused .cm-selectionBackground': {
      backgroundColor: 'rgba(232, 184, 74, 0.2) !important',
    },
    '.cm-gutters': { display: 'none' },
    '.cm-chord-line':   { color: colors.chord,   fontWeight: '900' },
    '.cm-section-line': { fontWeight: '700' },
    '.cm-tab-line':     { color: colors.tab,     fontSize: '0.85em' },
    '.cm-comment-line': { color: colors.comment, fontStyle: 'italic' },
  })
}

function buildFontSizeTheme(fontSize: number) {
  return EditorView.theme({ '&': { fontSize: `${fontSize}px` } })
}

type Props = {
  value: string
  isDark?: boolean
  fontSize?: number
  onChange: (value: string) => void
  onViewReady: (view: EditorView) => void
}

export function CifraEditor({ value, isDark = true, fontSize = 15, onChange, onViewReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const fontSizeCompartment = useRef(new Compartment())
  const colorThemeCompartment = useRef(new Compartment())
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
          sectionAutocomplete,
          autocompleteTheme,
          colorThemeCompartment.current.of(buildColorTheme(isDark)),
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
    if (view.state.doc.toString() === value) return
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    })
  }, [value])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: fontSizeCompartment.current.reconfigure(buildFontSizeTheme(fontSize)),
    })
  }, [fontSize])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: colorThemeCompartment.current.reconfigure(buildColorTheme(isDark)),
    })
  }, [isDark])

  return <div ref={containerRef} className="min-h-[50vh]" />
}
