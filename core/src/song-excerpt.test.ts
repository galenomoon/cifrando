import { describe, expect, it } from 'vitest'
import { describeSongExcerpt } from './song-excerpt'

describe('describeSongExcerpt', () => {
  it('junta só as linhas de letra, sem acordes, seções, tablaturas nem comentários', () => {
    const content = ['[Intro]', 'Am  G', 'E|---0---|', '', '[Verso]', 'C       G', '  Quando eu era criança  ', '(Am  G)', '// devagar', 'Eu ouvia o mar'].join('\n')
    expect(describeSongExcerpt(content)).toBe('Quando eu era criança / Eu ouvia o mar')
  })

  it('corta trechos longos com reticências', () => {
    expect(describeSongExcerpt('uma linha bem comprida de letra', 12)).toBe('uma linha b…')
  })

  it('cifra sem letra não tem trecho', () => {
    expect(describeSongExcerpt('[Intro]\nAm  G')).toBe('')
  })
})
