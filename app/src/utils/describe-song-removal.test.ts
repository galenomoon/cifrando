import { describe, expect, it } from 'vitest'
import { describeSongRemoval } from './describe-song-removal'

describe('describeSongRemoval', () => {
  it('avisa de quantos repertórios a música também sai', () => {
    expect(describeSongRemoval(0)).toBe('Remover da biblioteca?')
    expect(describeSongRemoval(1)).toBe('Remover da biblioteca? Ela também sai de 1 repertório.')
    expect(describeSongRemoval(3)).toBe('Remover da biblioteca? Ela também sai de 3 repertórios.')
  })
})
