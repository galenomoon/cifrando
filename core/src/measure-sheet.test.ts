import { describe, expect, it } from 'vitest'
import { findLongestLineLength } from './measure-sheet'

describe('findLongestLineLength', () => {
  it('mede a linha mais longa ignorando espaços no fim', () => {
    expect(findLongestLineLength('Am  G   \nQuando eu era criança\n')).toBe(21)
  })

  it('devolve zero para conteúdo vazio', () => {
    expect(findLongestLineLength('')).toBe(0)
  })
})
