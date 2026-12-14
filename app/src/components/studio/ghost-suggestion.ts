import { Prec, StateEffect, StateField } from '@codemirror/state'
import { Decoration, EditorView, ViewPlugin, WidgetType, keymap } from '@codemirror/view'
import type { ViewUpdate } from '@codemirror/view'

export type SuggestContinuation = (content: string, cursorOffset: number) => string | null

type GhostSuggestion = { position: number; text: string }

const SUGGESTION_DELAY_MS = 120

const setGhostSuggestion = StateEffect.define<GhostSuggestion | null>()

export function acceptGhostSuggestion(view: EditorView): boolean {
  const suggestion = view.state.field(ghostSuggestionField)
  if (!suggestion) return false
  view.dispatch({
    changes: { from: suggestion.position, insert: suggestion.text },
    selection: { anchor: suggestion.position + suggestion.text.length },
    userEvent: 'input.complete',
  })
  return true
}

function dismissGhostSuggestion(view: EditorView): boolean {
  if (!view.state.field(ghostSuggestionField)) return false
  view.dispatch({ effects: setGhostSuggestion.of(null) })
  return true
}

class GhostTextWidget extends WidgetType {
  readonly text: string

  constructor(text: string) {
    super()
    this.text = text
  }

  toDOM(view: EditorView) {
    const ghost = document.createElement('span')
    ghost.className = 'cm-ghost-suggestion'
    ghost.setAttribute('aria-label', `Sugestão: ${this.text.trim()}. Tab para aceitar`)
    ghost.textContent = this.text
    const hint = document.createElement('span')
    hint.className = 'cm-ghost-hint'
    hint.textContent = 'Tab'
    ghost.append(hint)
    ghost.addEventListener('mousedown', event => {
      event.preventDefault()
      acceptGhostSuggestion(view)
    })
    return ghost
  }
}

const ghostSuggestionField = StateField.define<GhostSuggestion | null>({
  create: () => null,
  update(current, transaction) {
    const effect = transaction.effects.find(candidate => candidate.is(setGhostSuggestion))
    if (effect) return effect.value
    if (transaction.docChanged || transaction.selection) return null
    return current
  },
  provide: field =>
    EditorView.decorations.from(field, suggestion => {
      if (!suggestion) return Decoration.none
      return Decoration.set([Decoration.widget({ widget: new GhostTextWidget(suggestion.text), side: 1 }).range(suggestion.position)])
    }),
})

function computeSuggestion(view: EditorView, suggestContinuation: SuggestContinuation): GhostSuggestion | null {
  const { main } = view.state.selection
  if (!main.empty) return null
  const text = suggestContinuation(view.state.doc.toString(), main.head)
  if (!text) return null
  return { position: main.head, text }
}

function createSuggestionScheduler(readSuggestContinuation: () => SuggestContinuation) {
  return ViewPlugin.fromClass(
    class {
      timer: ReturnType<typeof setTimeout> | undefined
      readonly view: EditorView

      constructor(view: EditorView) {
        this.view = view
      }

      update(update: ViewUpdate) {
        if (!update.docChanged && !update.selectionSet) return
        clearTimeout(this.timer)
        this.timer = setTimeout(() => {
          this.view.dispatch({ effects: setGhostSuggestion.of(computeSuggestion(this.view, readSuggestContinuation())) })
        }, SUGGESTION_DELAY_MS)
      }

      destroy() {
        clearTimeout(this.timer)
      }
    },
  )
}

export function ghostSuggestions(readSuggestContinuation: () => SuggestContinuation) {
  return [
    ghostSuggestionField,
    createSuggestionScheduler(readSuggestContinuation),
    Prec.highest(
      keymap.of([
        { key: 'Tab', run: acceptGhostSuggestion },
        { key: 'Escape', run: dismissGhostSuggestion },
      ]),
    ),
  ]
}
