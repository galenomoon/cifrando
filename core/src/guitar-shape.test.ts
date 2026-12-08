import { describe, expect, it } from 'vitest'
import { findGuitarShape } from './guitar-shape'

describe('findGuitarShape', () => {
  it('usa forma aberta conhecida', () => {
    expect(findGuitarShape('C')).toEqual({ frets: [-1, 3, 2, 0, 1, 0], baseFret: 1, isApproximate: false })
  })

  it('usa pestana na forma de E para F#m', () => {
    expect(findGuitarShape('F#m')).toEqual({ frets: [2, 4, 4, 2, 2, 2], baseFret: 1, isApproximate: false })
  })

  it('usa pestana na forma de A quando fica mais baixo', () => {
    expect(findGuitarShape('Bm')).toEqual({ frets: [-1, 2, 4, 4, 3, 2], baseFret: 1, isApproximate: false })
  })

  it('indica a casa inicial para formas altas', () => {
    expect(findGuitarShape('Ebm7')).toEqual({ frets: [-1, 6, 8, 6, 7, 6], baseFret: 6, isApproximate: false })
  })

  it('aceita bemol', () => {
    expect(findGuitarShape('Bb')).toEqual({ frets: [-1, 1, 3, 3, 3, 1], baseFret: 1, isApproximate: false })
  })

  it('ignora o baixo', () => {
    expect(findGuitarShape('G/B')).toEqual(findGuitarShape('G'))
  })

  it('entende a notação brasileira 7M e M7 como maj7', () => {
    expect(findGuitarShape('C7M')).toEqual(findGuitarShape('Cmaj7'))
    expect(findGuitarShape('DM7')).toEqual({ frets: [-1, 5, 7, 6, 7, 5], baseFret: 5, isApproximate: false })
  })

  it('monta power chord', () => {
    expect(findGuitarShape('F#5')).toEqual({ frets: [2, 4, 4, -1, -1, -1], baseFret: 1, isApproximate: false })
  })

  it('monta sus4 móvel', () => {
    expect(findGuitarShape('Bsus4')).toEqual({ frets: [-1, 2, 4, 4, 5, 2], baseFret: 2, isApproximate: false })
  })

  it('usa a forma básica aproximada para extensões', () => {
    expect(findGuitarShape('G7(13)')).toEqual({ ...findGuitarShape('G7'), isApproximate: true })
    expect(findGuitarShape('Am7(11)')).toEqual({ ...findGuitarShape('Am7'), isApproximate: true })
    expect(findGuitarShape('D79')).toEqual({ ...findGuitarShape('D7'), isApproximate: true })
  })

  it('devolve null para qualidade sem forma conhecida', () => {
    expect(findGuitarShape('C#9')).toBeNull()
    expect(findGuitarShape('Cdim(b5)')).toBeNull()
  })

  it('devolve null para o que não é acorde', () => {
    expect(findGuitarShape('x2')).toBeNull()
  })
})
