import { describe, expect, it } from 'vitest'
import { PULL_REFRESH_THRESHOLD_PX, computePullDistance } from './compute-pull-distance'

describe('computePullDistance', () => {
  it('não puxa quando o dedo sobe', () => {
    expect(computePullDistance(-20)).toBe(0)
  })

  it('puxa com resistência e chega ao ponto de atualizar', () => {
    expect(computePullDistance(40)).toBe(20)
    expect(computePullDistance(PULL_REFRESH_THRESHOLD_PX * 2)).toBe(PULL_REFRESH_THRESHOLD_PX)
  })

  it('para num limite', () => {
    expect(computePullDistance(1000)).toBe(104)
  })
})
