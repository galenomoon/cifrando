import type { CompletionContext, CompletionResult } from '@codemirror/autocomplete'
import { listSectionSnippets } from '@cifrando/core'

const OPEN_SECTION_PATTERN = /^\s*\[[^\]]*$/

export function completeSectionSnippet(context: CompletionContext): CompletionResult | null {
  const line = context.state.doc.lineAt(context.pos)
  const textBeforeCursor = context.state.sliceDoc(line.from, context.pos)
  if (!OPEN_SECTION_PATTERN.test(textBeforeCursor)) return null
  const otherContent = context.state.sliceDoc(0, line.from) + context.state.sliceDoc(line.to)
  const snippets = listSectionSnippets(otherContent)
  if (snippets.length === 0) return null
  return {
    from: line.from + textBeforeCursor.indexOf('['),
    to: line.to,
    options: snippets.map(({ header, snippet }) => ({ label: header, apply: snippet })),
  }
}
