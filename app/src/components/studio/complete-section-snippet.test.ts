import { CompletionContext } from '@codemirror/autocomplete'
import { EditorState } from '@codemirror/state'
import { describe, expect, it } from 'vitest'
import { completeSectionSnippet } from './complete-section-snippet'

function completeAtEnd(content: string) {
  const state = EditorState.create({ doc: content })
  return completeSectionSnippet(new CompletionContext(state, content.length, false))
}

describe('completeSectionSnippet', () => {
  it('ao digitar [ sugere as seções já escritas, colando o trecho inteiro', () => {
    const result = completeAtEnd('[Refrão]\nC  G\nlá lá\n\n[')
    expect(result?.options).toEqual([{ label: '[Refrão]', apply: '[Refrão]\nC  G\nlá lá' }])
    expect(result?.from).toBe('[Refrão]\nC  G\nlá lá\n\n'.length)
  })

  it('não sugere fora do começo de uma seção', () => {
    expect(completeAtEnd('[Refrão]\nC\nletra [')).toBeNull()
  })

  it('não sugere quando não há seções', () => {
    expect(completeAtEnd('C  G\n[')).toBeNull()
  })
})
