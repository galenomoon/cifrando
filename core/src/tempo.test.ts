import { describe, expect, it } from 'vitest'
import { BEATS_PER_BAR_OPTIONS, NO_TEMPO, STARTING_TEMPO, TAP_SAMPLE_SIZE, clampTempo, computeSecondsPerBeat, computeTapTempo, formatTimeSignature, isAccentedBeat, isLastCountInBeat, registerTap, shouldScheduleBeat, stepTempo } from './tempo'

describe('clampTempo', () => {
  it('arredonda e mantém entre 30 e 300 bpm', () => {
    expect(clampTempo(92.4)).toBe(92)
    expect(clampTempo(10)).toBe(30)
    expect(clampTempo(900)).toBe(300)
  })
})

describe('stepTempo', () => {
  it('sem andamento definido começa num valor comum', () => {
    expect(stepTempo(NO_TEMPO, 1)).toBe(STARTING_TEMPO)
    expect(stepTempo(NO_TEMPO, -1)).toBe(STARTING_TEMPO)
  })

  it('sobe e desce dentro dos limites', () => {
    expect(stepTempo(120, 1)).toBe(121)
    expect(stepTempo(30, -1)).toBe(30)
  })
})

describe('registerTap', () => {
  it('a primeira batida começa a contagem', () => {
    expect(registerTap([], 1000)).toEqual([1000])
  })

  it('uma pausa longa recomeça a contagem', () => {
    expect(registerTap([1000, 1500], 5000)).toEqual([5000])
  })

  it('guarda só as últimas batidas', () => {
    const taps = Array.from({ length: TAP_SAMPLE_SIZE }, (_, index) => index * 500)
    const nextTaps = registerTap(taps, TAP_SAMPLE_SIZE * 500)
    expect(nextTaps).toHaveLength(TAP_SAMPLE_SIZE)
    expect(nextTaps[0]).toBe(500)
  })
})

describe('computeTapTempo', () => {
  it('precisa de duas batidas', () => {
    expect(computeTapTempo([1000])).toBeNull()
  })

  it('calcula a média dos intervalos', () => {
    expect(computeTapTempo([0, 500, 1000, 1500])).toBe(120)
    expect(computeTapTempo([0, 640, 1310])).toBe(92)
  })
})

describe('computeSecondsPerBeat', () => {
  it('converte bpm em segundos por tempo', () => {
    expect(computeSecondsPerBeat(120)).toBe(0.5)
  })
})

describe('isAccentedBeat', () => {
  it('acentua o primeiro tempo de cada compasso', () => {
    expect(isAccentedBeat(0, 4)).toBe(true)
    expect(isAccentedBeat(3, 4)).toBe(false)
    expect(isAccentedBeat(4, 4)).toBe(true)
  })
})

describe('modos do metrônomo', () => {
  it('a contagem toca um compasso e para', () => {
    expect(shouldScheduleBeat('countIn', 3, 4)).toBe(true)
    expect(shouldScheduleBeat('countIn', 4, 4)).toBe(false)
    expect(isLastCountInBeat('countIn', 3, 4)).toBe(true)
    expect(isLastCountInBeat('countIn', 2, 4)).toBe(false)
  })

  it('o metrônomo contínuo nunca para sozinho', () => {
    expect(shouldScheduleBeat('continuous', 400, 4)).toBe(true)
    expect(isLastCountInBeat('continuous', 3, 4)).toBe(false)
  })
})

describe('formatTimeSignature', () => {
  it('escreve o compasso em quartos', () => {
    expect(BEATS_PER_BAR_OPTIONS.map(formatTimeSignature)).toEqual(['2/4', '3/4', '4/4'])
  })
})
