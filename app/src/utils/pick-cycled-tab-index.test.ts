import { describe, expect, it } from 'vitest'
import { pickCycledTabIndex } from './pick-cycled-tab-index'

describe('trocar de aba em ciclo', () => {
  it('avança e volta dando a volta nas pontas', () => {
    expect(pickCycledTabIndex(0, 1, 3)).toBe(1)
    expect(pickCycledTabIndex(2, 1, 3)).toBe(0)
    expect(pickCycledTabIndex(0, -1, 3)).toBe(2)
  })

  it('fora de uma aba, avançar vai para a primeira e voltar para a última', () => {
    expect(pickCycledTabIndex(-1, 1, 3)).toBe(0)
    expect(pickCycledTabIndex(-1, -1, 3)).toBe(2)
  })
})
