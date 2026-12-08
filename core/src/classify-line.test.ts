import { describe, expect, it } from 'vitest'
import { classifyLine } from './classify-line'

describe('classifyLine', () => {
  it('reconhece linha de acordes', () => {
    expect(classifyLine('Am        G      F')).toBe('chord')
  })

  it('reconhece acordes com baixo e extensões', () => {
    expect(classifyLine('G/B  Dsus4  E7  F#m')).toBe('chord')
  })

  it('reconhece acordes com extensões entre parênteses', () => {
    expect(classifyLine('Am7(9)  C7(b9)  D7(9/11)')).toBe('chord')
  })

  it('reconhece letra', () => {
    expect(classifyLine('Quando eu era criança')).toBe('lyric')
  })

  it('reconhece seção entre colchetes', () => {
    expect(classifyLine('[Refrão]')).toBe('section')
  })

  it('não trata colchetes vazios como seção', () => {
    expect(classifyLine('[]')).toBe('lyric')
  })

  it('reconhece tablatura', () => {
    expect(classifyLine('E|-------0-----|')).toBe('tab')
  })

  it('reconhece comentário', () => {
    expect(classifyLine('  // capo na 2ª casa')).toBe('comment')
  })

  it('reconhece anotação de acordes entre parênteses', () => {
    expect(classifyLine('(Am  G)')).toBe('chord-annotation')
  })

  it('trata parênteses com texto como letra', () => {
    expect(classifyLine('(bis)')).toBe('lyric')
  })

  it('trata linha vazia como letra', () => {
    expect(classifyLine('')).toBe('lyric')
  })
})
