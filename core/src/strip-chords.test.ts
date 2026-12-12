import { describe, expect, it } from 'vitest'
import { stripChords } from './strip-chords'

describe('stripChords', () => {
  it('tira acordes, anotações e tablaturas e mantém seções, letra e comentários', () => {
    const content = ['[Intro] @1', 'Am  G', 'E|---0---|', '', '[Verso]', 'C       G', 'Quando eu era criança', '(Am  G)', '// devagar'].join('\n')
    expect(stripChords(content)).toBe(['[Intro] @1', '', '[Verso]', 'Quando eu era criança', '// devagar'].join('\n'))
  })
})
