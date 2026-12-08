import { describe, expect, it } from 'vitest'
import { detectUseFlats, shiftNote, transposeChordLine } from './transpose'

describe('shiftNote', () => {
  it('sobe com sustenido', () => {
    expect(shiftNote('B', 1, false)).toBe('C')
    expect(shiftNote('F', 1, false)).toBe('F#')
  })

  it('desce com bemol', () => {
    expect(shiftNote('C', -1, true)).toBe('B')
    expect(shiftNote('D', -1, true)).toBe('Db')
  })

  it('aceita nota bemol na entrada', () => {
    expect(shiftNote('Bb', 2, false)).toBe('C')
  })

  it('devolve a entrada quando não é nota', () => {
    expect(shiftNote('X', 1, false)).toBe('X')
  })
})

describe('detectUseFlats', () => {
  it('usa bemol quando o tom é bemol', () => {
    expect(detectUseFlats('Bb')).toBe(true)
  })

  it('usa sustenido nos outros casos', () => {
    expect(detectUseFlats('F#m')).toBe(false)
    expect(detectUseFlats('G')).toBe(false)
    expect(detectUseFlats('')).toBe(false)
  })
})

describe('transposeChordLine', () => {
  it('não altera a linha com zero semitons', () => {
    expect(transposeChordLine('Am  G', 0, false)).toBe('Am  G')
  })

  it('transpõe raiz, qualidade e baixo', () => {
    expect(transposeChordLine('Am  G/B  Dsus4', 2, false)).toBe('Bm  A/C#  Esus4')
  })

  it('preserva os espaços entre acordes', () => {
    expect(transposeChordLine('C        G', 2, false)).toBe('D        A')
  })

  it('mantém tokens que não são acordes', () => {
    expect(transposeChordLine('C  x2', 2, false)).toBe('D  x2')
  })

  it('mantém o token quando a raiz não é nota', () => {
    expect(transposeChordLine('C  H7', 2, false)).toBe('D  H7')
  })
})
