import { describe, expect, it } from 'vitest'
import { tokenizeSearchQuery } from './tokenize-search-query'

describe('tokenizeSearchQuery', () => {
  it('separa palavras sem acento, caixa nem pontuação', () => {
    expect(tokenizeSearchQuery('  Tua Exceção, @GVLENO! ')).toEqual(['tua', 'excecao', 'gvleno'])
  })

  it('ignora letras soltas e palavras repetidas', () => {
    expect(tokenizeSearchQuery('a tua e a tua')).toEqual(['tua'])
  })

  it('limita a quantidade de palavras', () => {
    expect(tokenizeSearchQuery('um dois tres quatro cinco seis sete oito nove dez')).toHaveLength(8)
  })
})
