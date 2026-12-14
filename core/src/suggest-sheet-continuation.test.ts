import { describe, expect, it } from 'vitest'
import { buildChordModel } from './chord-model'
import { suggestSheetContinuation } from './suggest-sheet-continuation'

function suggestAtEnd(content: string, key = '', model = {}) {
  return suggestSheetContinuation({ content, cursorOffset: content.length, key, model })
}

describe('sugestão de continuação da cifra', () => {
  it('completa a linha de acordes até o tamanho da linha anterior, no mesmo espaçamento', () => {
    const content = ['[Verso]', 'C    G    Am    F', 'letra', 'C    G'].join('\n')
    expect(suggestAtEnd(content, 'C')).toBe('    Am    F')
    expect(suggestAtEnd(`${content}    `, 'C')).toBe('Am    F')
  })

  it('aprende com a biblioteca para escolher o próximo acorde', () => {
    const model = buildChordModel(['C  Em  F  G\nletra\nC  Em  F  G\nletra'])
    expect(suggestAtEnd('[Verso]\nD  F#m', 'D', model)).toBe('  G  A')
  })

  it('linha de acordes já completa ou sem tom não sugere nada', () => {
    expect(suggestAtEnd(['C  G  Am  F', 'letra', 'C  G  Am  F'].join('\n'), 'C')).toBeNull()
    expect(suggestAtEnd('[Verso]\nX', '')).toBeNull()
    expect(suggestAtEnd('C#m  F  Bb  E  Ab  D  G#m  Eb\nletra\nC#m')).toBeNull()
  })

  it('repete a seção que já apareceu, linha por linha', () => {
    const chorus = ['[Refrão]', 'F  G  C', 'canta comigo']
    const content = [...chorus, '', '[Verso]', 'Am  G', 'outra letra', '', '[Refrão]', 'F  G  C', ''].join('\n')
    expect(suggestAtEnd(content)).toBe('canta comigo')
    expect(suggestAtEnd(`${content}canta comigo\n`)).toBeNull()
  })

  it('depois de uma letra, repete a progressão do verso', () => {
    const content = ['[Verso]', 'C  G', 'primeira', 'Am  F', 'segunda', ''].join('\n')
    expect(suggestAtEnd(content, 'C')).toBe('C  G')
    expect(suggestAtEnd(['[Verso]', 'C  G', 'primeira', ''].join('\n'), 'C')).toBe('C  G')
  })

  it('seção nova começa com uma progressão do tom', () => {
    expect(suggestAtEnd('[Intro]\n', 'G')).toBe('G  D  Em  C')
    expect(suggestAtEnd('C  G\nletra\n[Ponte]\n')).toBe('Am  F')
  })

  it('não sugere no meio da linha, em letra ou sem contexto', () => {
    expect(suggestSheetContinuation({ content: 'C  G\nletra', cursorOffset: 2, key: 'C', model: {} })).toBeNull()
    expect(suggestAtEnd('[Verso]\nC  G\numa letra')).toBeNull()
    expect(suggestAtEnd('')).toBeNull()
    expect(suggestAtEnd('[Verso]\nC  G\n[Refrão]\nF  G\n\n')).toBeNull()
  })

  it('sem seção, depois de uma letra também repete os acordes', () => {
    expect(suggestAtEnd('C  G\nletra\n', 'C')).toBe('C  G')
  })
})
