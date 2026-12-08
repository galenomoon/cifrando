import { describe, expect, it } from 'vitest'
import { simplifyChord } from './simplify-chord'

describe('simplifyChord', () => {
  it('remove extensões de acorde menor', () => {
    expect(simplifyChord('Am7(9)')).toBe('Am')
  })

  it('remove baixo', () => {
    expect(simplifyChord('G/B')).toBe('G')
  })

  it('remove extensões de acorde maior', () => {
    expect(simplifyChord('A7sus4')).toBe('A')
    expect(simplifyChord('C#maj7')).toBe('C#')
  })

  it('não confunde maj com menor', () => {
    expect(simplifyChord('Fmaj7')).toBe('F')
  })

  it('devolve a entrada quando não é acorde', () => {
    expect(simplifyChord('x2')).toBe('x2')
  })
})
