import { Feather, FileText, Globe, ListMusic, Music2 } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { findTabIcon } from './find-tab-icon'

describe('ícone da aba', () => {
  it('mostra o tipo da página pelo caminho', () => {
    expect(findTabIcon('/musica/1')).toBe(Music2)
    expect(findTabIcon('/repertorios/1/musica/2')).toBe(Music2)
    expect(findTabIcon('/repertorios/1')).toBe(ListMusic)
    expect(findTabIcon('/estudio/1')).toBe(Feather)
    expect(findTabIcon('/cifra-club/a/b')).toBe(Globe)
    expect(findTabIcon('/outra')).toBe(FileText)
  })
})
