import { describe, expect, it } from 'vitest'
import { shouldUseFlatsForKey, transposeKey } from './key'

describe('transposeKey', () => {
  it('mantém o tom com zero semitons', () => {
    expect(transposeKey('G', 0)).toBe('G')
  })

  it('sobe tom maior usando sustenido quando o destino é sustenido', () => {
    expect(transposeKey('G', 2)).toBe('A')
    expect(transposeKey('E', 2)).toBe('F#')
  })

  it('usa bemol quando o destino é um tom bemol', () => {
    expect(transposeKey('G', 3)).toBe('Bb')
    expect(transposeKey('C', 3)).toBe('Eb')
  })

  it('transpõe tom menor', () => {
    expect(transposeKey('Am', 3)).toBe('Cm')
    expect(transposeKey('Am', 1)).toBe('Bbm')
    expect(transposeKey('Em', 2)).toBe('F#m')
  })

  it('devolve vazio para tom desconhecido', () => {
    expect(transposeKey('', 2)).toBe('')
    expect(transposeKey('X', 2)).toBe('')
  })
})

describe('shouldUseFlatsForKey', () => {
  it('reconhece tons bemóis', () => {
    expect(shouldUseFlatsForKey('Bb')).toBe(true)
    expect(shouldUseFlatsForKey('Dm')).toBe(true)
    expect(shouldUseFlatsForKey('F')).toBe(true)
  })

  it('reconhece tons sustenidos e naturais', () => {
    expect(shouldUseFlatsForKey('G')).toBe(false)
    expect(shouldUseFlatsForKey('F#m')).toBe(false)
  })
})
