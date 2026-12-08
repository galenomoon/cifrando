import { describe, expect, it } from 'vitest'
import { normalizeSearchText } from './normalize-search-text'

describe('normalizeSearchText', () => {
  it('remove acentos e caixa', () => {
    expect(normalizeSearchText('Coração de Estudante')).toBe('coracao de estudante')
  })
})
