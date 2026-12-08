import { describe, expect, it } from 'vitest'
import { detectUseFlats, findNoteIndex, shiftNote, transposeChord, transposeChordLine } from './transpose'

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

  it('transpõe raiz, qualidade e baixo mantendo cada acorde na coluna original', () => {
    expect(transposeChordLine('Am  G/B  Dsus4', 2, false)).toBe('Bm  A/C# Esus4')
  })

  it('não desloca os acordes seguintes quando um acorde cresce', () => {
    expect(transposeChordLine('C       G       Am', 1, false)).toBe('C#      G#      A#m')
  })

  it('mantém ao menos um espaço quando não há folga', () => {
    expect(transposeChordLine('C G', 1, false)).toBe('C# G#')
  })

  it('preserva o recuo inicial', () => {
    expect(transposeChordLine('    Am', 2, false)).toBe('    Bm')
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

describe('transposeChord', () => {
  it('transpõe acorde com baixo', () => {
    expect(transposeChord('D/F#', -2, true)).toBe('C/E')
  })

  it('mantém a qualidade do acorde', () => {
    expect(transposeChord('Am7(9)', 3, false)).toBe('Cm7(9)')
  })
})

describe('findNoteIndex', () => {
  it('acha sustenido e bemol', () => {
    expect(findNoteIndex('C#')).toBe(1)
    expect(findNoteIndex('Db')).toBe(1)
  })

  it('devolve -1 para o que não é nota', () => {
    expect(findNoteIndex('H')).toBe(-1)
  })
})
