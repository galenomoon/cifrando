import { describe, expect, it } from 'vitest'
import { describeHistoryDay } from './describe-history-day'

const NOW = new Date(2026, 11, 12, 15, 30).getTime()

describe('describeHistoryDay', () => {
  it('chama de hoje o que foi aberto no mesmo dia', () => {
    expect(describeHistoryDay(new Date(2026, 11, 12, 0, 5).getTime(), NOW)).toBe('Hoje')
  })

  it('chama de ontem o que foi aberto no dia anterior, mesmo há menos de 24 horas', () => {
    expect(describeHistoryDay(new Date(2026, 11, 11, 23, 50).getTime(), NOW)).toBe('Ontem')
  })

  it('mostra dia da semana e data para dias mais antigos', () => {
    expect(describeHistoryDay(new Date(2026, 11, 8, 10).getTime(), NOW)).toBe('terça-feira, 8 de dezembro')
  })

  it('usa a hora atual quando não recebe uma', () => {
    expect(describeHistoryDay(Date.now())).toBe('Hoje')
  })
})
