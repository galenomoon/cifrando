import { describe, expect, it } from 'vitest'
import { listChords, listSections, splitSheetIntoBlocks } from './sheet'

const SHEET = `[Intro]
Am  G

[Verso]
Am        G
Quando eu era criança
F         C/E
Brincava no quintal
[Refrão]
F    G    Am
Lá lá lá`

describe('splitSheetIntoBlocks', () => {
  it('separa por linha vazia e por seção', () => {
    expect(splitSheetIntoBlocks(SHEET)).toEqual([
      ['[Intro]', 'Am  G'],
      ['[Verso]', 'Am        G', 'Quando eu era criança', 'F         C/E', 'Brincava no quintal'],
      ['[Refrão]', 'F    G    Am', 'Lá lá lá'],
    ])
  })

  it('ignora várias linhas vazias seguidas', () => {
    expect(splitSheetIntoBlocks('A\n\n\n\nB\n')).toEqual([['A'], ['B']])
  })

  it('devolve lista vazia para conteúdo vazio', () => {
    expect(splitSheetIntoBlocks('')).toEqual([])
  })
})

describe('listSections', () => {
  it('lista as seções com o índice do bloco', () => {
    expect(listSections(SHEET)).toEqual([
      { name: 'Intro', blockIndex: 0 },
      { name: 'Verso', blockIndex: 1 },
      { name: 'Refrão', blockIndex: 2 },
    ])
  })

  it('ignora blocos sem seção', () => {
    expect(listSections('Am  G\nletra\n\n[Final]\nC')).toEqual([{ name: 'Final', blockIndex: 1 }])
  })
})

describe('listChords', () => {
  it('lista acordes únicos na ordem em que aparecem', () => {
    expect(listChords(SHEET)).toEqual(['Am', 'G', 'F', 'C/E'])
  })
})
