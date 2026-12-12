import { describe, expect, it } from 'vitest'
import { formatEventDate } from './format-event-date'

describe('Data do show', () => {
  it('mostra dia da semana, dia e mês sem depender do fuso', () => {
    expect(formatEventDate('2026-12-25')).toBe(new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.UTC(2026, 11, 25)))
    expect(formatEventDate('2026-12-25')).toContain('25')
  })

  it('diz quando o show ainda não tem data', () => {
    expect(formatEventDate(null)).toBe('sem data')
  })
})
