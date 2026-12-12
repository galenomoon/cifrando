import { describe, expect, it } from 'vitest'
import { findSectionAtBar, parseSectionHeader } from './section-header'

describe('parseSectionHeader', () => {
  it('lê o nome da seção', () => {
    expect(parseSectionHeader('  [Refrão] ')).toEqual({ name: 'Refrão', bar: null })
  })

  it('lê o compasso em que a seção começa', () => {
    expect(parseSectionHeader('[Refrão] @33')).toEqual({ name: 'Refrão', bar: 33 })
    expect(parseSectionHeader('[Ponte]@ 9')).toEqual({ name: 'Ponte', bar: 9 })
  })

  it('não aceita compasso zero nem texto solto depois da seção', () => {
    expect(parseSectionHeader('[Refrão] @0')).toBeNull()
    expect(parseSectionHeader('[Refrão] 2x')).toBeNull()
  })

  it('não trata colchetes vazios como seção', () => {
    expect(parseSectionHeader('[]')).toBeNull()
  })
})

describe('findSectionAtBar', () => {
  const sections = [
    { name: 'Intro', bar: 1 },
    { name: 'Sem marca', bar: null },
    { name: 'Verso', bar: 5 },
    { name: 'Refrão', bar: 21 },
  ]

  it('devolve a última seção que já começou', () => {
    expect(findSectionAtBar(sections, 1)?.name).toBe('Intro')
    expect(findSectionAtBar(sections, 20)?.name).toBe('Verso')
    expect(findSectionAtBar(sections, 40)?.name).toBe('Refrão')
  })

  it('usa o maior compasso mesmo fora de ordem', () => {
    expect(findSectionAtBar([{ bar: 9 }, { bar: 1 }], 12)).toEqual({ bar: 9 })
  })

  it('devolve nada antes da primeira seção marcada ou sem marcas', () => {
    expect(findSectionAtBar([{ bar: 3 }], 2)).toBeNull()
    expect(findSectionAtBar([{ bar: null }], 2)).toBeNull()
  })
})
