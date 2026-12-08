import { describe, expect, it } from 'vitest'
import { normalizeSheetContent } from './normalize-sheet-content'

describe('normalizeSheetContent', () => {
  it('remove caracteres invisíveis', () => {
    expect(normalizeSheetContent('​[Intro]\n​Am')).toBe('[Intro]\nAm')
  })

  it('separa acordes que vêm na mesma linha da seção mantendo a coluna', () => {
    expect(normalizeSheetContent('[Intro] G  G/B  C\n        G  G/B  C')).toBe(
      '[Intro]\n        G  G/B  C\n        G  G/B  C',
    )
  })

  it('não separa seção seguida de texto que não é acorde', () => {
    expect(normalizeSheetContent('[Refrão] 2x')).toBe('[Refrão] 2x')
  })

  it('normaliza quebras de linha do Windows e espaços no fim', () => {
    expect(normalizeSheetContent('Am   \r\nletra  ')).toBe('Am\nletra')
  })
})
