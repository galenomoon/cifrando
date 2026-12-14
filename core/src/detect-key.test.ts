import { describe, expect, it } from 'vitest'
import { detectKeyCandidates, isAutomaticKey, resolveAutomaticKey } from './detect-key'

function sheetOf(...chordLines: string[]) {
  return chordLines.flatMap(line => [line, 'letra qualquer']).join('\n')
}

describe('detectKeyCandidates', () => {
  it('reconhece o tom maior pelos acordes do campo harmônico', () => {
    expect(detectKeyCandidates(sheetOf('[Verso]', 'G  D  Em  C', 'G  D  C  G'))[0]).toBe('G')
  })

  it('reconhece o tom menor quando a música gira em torno do acorde menor', () => {
    expect(detectKeyCandidates(sheetOf('Am  F  C  G', 'Am  Dm  E7  Am'))[0]).toBe('Am')
  })

  it('escreve com bemóis os tons que usam bemol', () => {
    expect(detectKeyCandidates(sheetOf('Bb  F  Gm  Eb', 'Bb  Eb  F  Bb'))[0]).toBe('Bb')
    expect(detectKeyCandidates(sheetOf('Dm  Bb  C  Dm'))[0]).toBe('Dm')
  })

  it('sugere dois tons quando a cifra é ambígua', () => {
    expect(detectKeyCandidates(sheetOf('C  Am  C  Am'))).toEqual(expect.arrayContaining(['C', 'Am']))
    expect(detectKeyCandidates(sheetOf('C  Am  C  Am'))).toHaveLength(2)
  })

  it('ignora acordes com nota que não existe na escala usada', () => {
    expect(detectKeyCandidates(sheetOf('E#  C  F  G  C'))[0]).toBe('C')
  })

  it('aceita acordes com extensões e baixo', () => {
    expect(detectKeyCandidates(sheetOf('Cmaj7  Am7  Dm7  G7/B', 'Cmaj7  F  G7  C'))[0]).toBe('C')
  })

  it('sem acordes ou com acordes sem sentido não sugere tom', () => {
    expect(detectKeyCandidates('só letra\nsem acorde')).toEqual([])
    expect(detectKeyCandidates('C#m  F  Bb  E  Ab  D  G#m  Eb')).toEqual([])
  })
})

describe('tom automático', () => {
  it('tom vazio ou igual ao detectado é automático; outro tom foi escolhido à mão', () => {
    expect(isAutomaticKey('', 'qualquer')).toBe(true)
    expect(isAutomaticKey('G', sheetOf('G  D  Em  C  G'))).toBe(true)
    expect(isAutomaticKey('A', sheetOf('G  D  Em  C  G'))).toBe(false)
  })

  it('acompanha os acordes enquanto o tom não foi escolhido à mão', () => {
    expect(resolveAutomaticKey('', '', sheetOf('G  D  Em  C  G'))).toBe('G')
    expect(resolveAutomaticKey('G', sheetOf('G  D  Em  C  G'), sheetOf('D  A  Bm  G  D'))).toBe('D')
    expect(resolveAutomaticKey('G', sheetOf('G  D  Em  C  G'), sheetOf('G  D  Em  C  G  C'))).toBeNull()
    expect(resolveAutomaticKey('G', sheetOf('G  D  Em  C  G'), 'sem acordes')).toBe('')
  })

  it('não mexe no tom escolhido à mão', () => {
    expect(resolveAutomaticKey('A', sheetOf('G  D  Em  C  G'), sheetOf('D  A  Bm  G  D'))).toBeNull()
  })
})
