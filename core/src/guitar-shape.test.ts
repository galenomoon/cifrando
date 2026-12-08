import { describe, expect, it } from 'vitest'
import { findGuitarShape } from './guitar-shape'

describe('findGuitarShape', () => {
  it('usa forma aberta conhecida', () => {
    expect(findGuitarShape('C')).toEqual({ frets: [-1, 3, 2, 0, 1, 0], baseFret: 1 })
  })

  it('usa pestana na forma de E para F#m', () => {
    expect(findGuitarShape('F#m')).toEqual({ frets: [2, 4, 4, 2, 2, 2], baseFret: 1 })
  })

  it('usa pestana na forma de A quando fica mais baixo', () => {
    expect(findGuitarShape('Bm')).toEqual({ frets: [-1, 2, 4, 4, 3, 2], baseFret: 1 })
  })

  it('indica a casa inicial para formas altas', () => {
    expect(findGuitarShape('Ebm7')).toEqual({ frets: [-1, 6, 8, 6, 7, 6], baseFret: 6 })
  })

  it('aceita bemol', () => {
    expect(findGuitarShape('Bb')).toEqual({ frets: [-1, 1, 3, 3, 3, 1], baseFret: 1 })
  })

  it('ignora o baixo', () => {
    expect(findGuitarShape('G/B')).toEqual(findGuitarShape('G'))
  })

  it('devolve null para qualidade sem forma conhecida', () => {
    expect(findGuitarShape('C#9')).toBeNull()
  })

  it('devolve null para o que não é acorde', () => {
    expect(findGuitarShape('x2')).toBeNull()
  })
})
