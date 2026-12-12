import { describe, expect, it } from 'vitest'
import { renderChord, renderSheetLine } from './render-line'

const NO_CHANGES = { semitones: 0, useFlats: false, simplify: false }

describe('renderSheetLine', () => {
  it('transpõe linha de acorde', () => {
    expect(renderSheetLine('Am    G', { ...NO_CHANGES, semitones: 2 })).toEqual({ type: 'chord', text: 'Bm    A' })
  })

  it('simplifica linha de acorde', () => {
    expect(renderSheetLine('Am7(9)  G/B', { ...NO_CHANGES, simplify: true })).toEqual({ type: 'chord', text: 'Am      G' })
  })

  it('transpõe anotação de acordes entre parênteses', () => {
    expect(renderSheetLine('(Am  G)', { ...NO_CHANGES, semitones: 2 })).toEqual({ type: 'chord-annotation', text: '(Bm  A)' })
  })

  it('mostra só o nome da seção', () => {
    expect(renderSheetLine('[Refrão]', NO_CHANGES)).toEqual({ type: 'section', text: 'Refrão' })
  })

  it('separa o compasso marcado do nome da seção', () => {
    expect(renderSheetLine('[Refrão] @33', NO_CHANGES)).toEqual({ type: 'section', text: 'Refrão', bar: 33 })
  })

  it('não mexe em letra', () => {
    expect(renderSheetLine('Am I wrong', { ...NO_CHANGES, semitones: 2 })).toEqual({ type: 'lyric', text: 'Am I wrong' })
  })
})

describe('renderChord', () => {
  it('transpõe e simplifica um acorde', () => {
    expect(renderChord('Am7(9)', { semitones: 2, useFlats: false, simplify: true })).toBe('Bm')
  })
})
