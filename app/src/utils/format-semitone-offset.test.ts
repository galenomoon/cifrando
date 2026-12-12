import { describe, expect, it } from 'vitest'
import { formatSemitoneOffset } from './format-semitone-offset'

describe('formatSemitoneOffset', () => {
  it('põe sinal de mais só nas subidas', () => {
    expect(formatSemitoneOffset(2)).toBe('+2')
    expect(formatSemitoneOffset(0)).toBe('0')
    expect(formatSemitoneOffset(-3)).toBe('-3')
  })
})
