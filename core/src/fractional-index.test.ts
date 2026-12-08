import { describe, expect, it } from 'vitest'
import { generatePositionAfter, generatePositionBetween } from './fractional-index'

function insertRepeatedly(insert: (positions: string[]) => { index: number; position: string }, times: number) {
  const positions: string[] = []
  for (let step = 0; step < times; step++) {
    const { index, position } = insert(positions)
    positions.splice(index, 0, position)
  }
  return positions
}

function isStrictlySorted(positions: string[]) {
  return positions.every((position, index) => index === 0 || positions[index - 1] < position)
}

describe('generatePositionBetween', () => {
  it('gera a primeira posição', () => {
    expect(generatePositionBetween(null, null)).toBe('V')
  })

  it('gera posição entre duas', () => {
    const position = generatePositionBetween('A', 'C')
    expect(position > 'A' && position < 'C').toBe(true)
  })

  it('gera posição entre vizinhas imediatas', () => {
    const position = generatePositionBetween('A', 'B')
    expect(position > 'A' && position < 'B').toBe(true)
  })

  it('gera posição antes da primeira', () => {
    const position = generatePositionBetween(null, '1')
    expect(position < '1').toBe(true)
  })

  it('gera posição entre chaves com prefixo comum', () => {
    const position = generatePositionBetween('Va', 'Vb')
    expect(position > 'Va' && position < 'Vb').toBe(true)
  })

  it('gera posição antes de chave mais longa', () => {
    const position = generatePositionBetween('A', 'B5')
    expect(position > 'A' && position < 'B5').toBe(true)
  })

  it('mantém a ordem ao inserir sempre no começo', () => {
    const positions = insertRepeatedly(current => ({ index: 0, position: generatePositionBetween(null, current[0] ?? null) }), 200)
    expect(isStrictlySorted(positions)).toBe(true)
  })

  it('mantém a ordem ao inserir sempre no fim', () => {
    const positions = insertRepeatedly(current => ({ index: current.length, position: generatePositionAfter(current.at(-1) ?? null) }), 200)
    expect(isStrictlySorted(positions)).toBe(true)
  })

  it('mantém a ordem ao inserir sempre no meio', () => {
    const positions = insertRepeatedly(current => {
      const index = Math.floor(current.length / 2)
      return { index, position: generatePositionBetween(current[index - 1] ?? null, current[index] ?? null) }
    }, 200)
    expect(isStrictlySorted(positions)).toBe(true)
  })

  it('recusa limites fora de ordem', () => {
    expect(() => generatePositionBetween('C', 'A')).toThrow('A posição anterior precisa vir antes da seguinte')
  })
})
