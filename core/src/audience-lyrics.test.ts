import { describe, expect, it } from 'vitest'
import { extractAudienceLyrics } from './audience-lyrics'

describe('extractAudienceLyrics', () => {
  it('deixa só a letra e os nomes das seções, sem acordes, tablaturas, comentários e compassos', () => {
    const content = ['[Intro] @1', 'Am  G', 'E|---0---|', '', '', '', '[Verso] @9', 'C       G', 'Quando eu era criança   ', '(Am  G)', '// devagar aqui', 'Eu ouvia o mar', ''].join('\n')
    expect(extractAudienceLyrics(content)).toBe(['[Intro]', '', '[Verso]', 'Quando eu era criança', 'Eu ouvia o mar'].join('\n'))
  })

  it('cifra sem letra fica vazia', () => {
    expect(extractAudienceLyrics('Am  G\nC  F')).toBe('')
  })
})
