import { describe, expect, it } from 'vitest'
import { buildChordModel, predictNextChords } from './chord-model'

function sheetOf(...chordLines: string[]) {
  return chordLines.flatMap(line => [line, 'letra']).join('\n')
}

describe('modelo de acordes aprendido nas cifras', () => {
  it('aprende a progressão em graus e prevê em outro tom', () => {
    const model = buildChordModel([sheetOf('C  Am  F  G', 'C  Am  F  G'), sheetOf('D  Bm  G  A', 'D  Bm  G  A')])
    expect(predictNextChords(model, 'G', ['G', 'Em'], 2)).toEqual(['C', 'D'])
  })

  it('escolhe o acorde que mais vezes veio depois', () => {
    const model = buildChordModel([sheetOf('C  G  C  F  C  G  C  G')])
    expect(predictNextChords(model, 'C', ['Am', 'C'], 1)).toEqual(['G'])
  })

  it('usa a grafia que a cifra já usa para o mesmo acorde', () => {
    const model = buildChordModel([sheetOf('C  Am  F  G', 'C  Am  F  G')])
    expect(predictNextChords(model, 'C', ['C', 'Am7', 'F', 'G', 'C'], 1)).toEqual(['Am7'])
  })

  it('sem nada aprendido segue uma progressão comum do tom', () => {
    expect(predictNextChords({}, 'C', [], 4)).toEqual(['C', 'G', 'Am', 'F'])
    expect(predictNextChords({}, 'Am', ['Am'], 3)).toEqual(['F', 'C', 'G'])
    expect(predictNextChords({}, 'Bb', ['Bb', 'Dm'], 1)).toEqual(['Bb'])
    expect(predictNextChords({}, 'F', ['F', 'Cb'], 1)).toEqual(['C'])
  })

  it('ignora cifras sem tom reconhecível e não prevê sem tom', () => {
    expect(buildChordModel(['só letra'])).toEqual({})
    expect(predictNextChords({}, '', ['C'], 2)).toEqual([])
    expect(predictNextChords({}, 'C', ['C'], 0)).toEqual([])
  })
})
