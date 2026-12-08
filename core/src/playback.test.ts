import { describe, expect, it } from 'vitest'
import { describePlayback } from './playback'

describe('describePlayback', () => {
  it('sem transposição nem capo toca no tom original', () => {
    expect(describePlayback('G', 0, 0)).toEqual({ playingKey: 'G', shapeKey: 'G', shapeSemitones: 0, useFlats: false })
  })

  it('transpõe para o tom escolhido', () => {
    expect(describePlayback('G', 2, 0)).toEqual({ playingKey: 'A', shapeKey: 'A', shapeSemitones: 2, useFlats: false })
  })

  it('com capo mostra as formas abaixo do tom que soa', () => {
    expect(describePlayback('G', 2, 2)).toEqual({ playingKey: 'A', shapeKey: 'G', shapeSemitones: 0, useFlats: false })
  })

  it('usa bemol quando as formas ficam num tom bemol', () => {
    expect(describePlayback('C', 3, 0)).toMatchObject({ shapeKey: 'Eb', useFlats: true })
  })

  it('sem tom conhecido usa sustenido', () => {
    expect(describePlayback('', 1, 0)).toEqual({ playingKey: '', shapeKey: '', shapeSemitones: 1, useFlats: false })
  })
})
