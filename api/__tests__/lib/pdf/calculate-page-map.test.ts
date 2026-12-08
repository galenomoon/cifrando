jest.mock('@react-pdf/renderer', () => ({
  Document: jest.fn(),
  Page: jest.fn(),
  Text: jest.fn(),
  View: jest.fn(),
  StyleSheet: { create: jest.fn() },
  Font: { register: jest.fn() },
}))

import { calculatePageMap } from '@/lib/pdf/cifra-document'
import type { CifraPDFData } from '@/lib/pdf/cifra-document'

function makeCifra(lineCount: number): CifraPDFData {
  return {
    title: 'Test',
    artist: null,
    key: null,
    capo: 0,
    content: Array(lineCount).fill('Am').join('\n'),
  }
}

describe('calculatePageMap', () => {
  it('returns empty array for no cifras', () => {
    expect(calculatePageMap([], 1)).toEqual([])
  })

  it('assigns page 3 to the first cifra (cover=1, toc=2)', () => {
    expect(calculatePageMap([makeCifra(1)], 1)).toEqual([3])
  })

  it('single column: 34 lines fits in 1 page', () => {
    expect(calculatePageMap([makeCifra(34), makeCifra(1)], 1)).toEqual([3, 4])
  })

  it('single column: 35 lines spills to 2 pages', () => {
    expect(calculatePageMap([makeCifra(35), makeCifra(1)], 1)).toEqual([3, 5])
  })

  it('single column: 72 lines fits in 2 pages (34 + 38)', () => {
    expect(calculatePageMap([makeCifra(72), makeCifra(1)], 1)).toEqual([3, 5])
  })

  it('single column: 73 lines needs 3 pages (34 + 38 + 1)', () => {
    expect(calculatePageMap([makeCifra(73), makeCifra(1)], 1)).toEqual([3, 6])
  })

  it('double column: 68 lines fits in 1 page', () => {
    expect(calculatePageMap([makeCifra(68), makeCifra(1)], 2)).toEqual([3, 4])
  })

  it('double column: 69 lines spills to 2 pages', () => {
    expect(calculatePageMap([makeCifra(69), makeCifra(1)], 2)).toEqual([3, 5])
  })

  it('accumulates pages correctly across three cifras', () => {
    const result = calculatePageMap([makeCifra(34), makeCifra(35), makeCifra(1)], 1)
    expect(result).toEqual([3, 4, 6])
  })
})
