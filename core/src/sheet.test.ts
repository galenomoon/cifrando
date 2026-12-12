import { describe, expect, it } from 'vitest'
import { listChords, listSectionSnippets, listSections, splitSheetIntoBlocks } from './sheet'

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
      { name: 'Intro', bar: null, blockIndex: 0 },
      { name: 'Verso', bar: null, blockIndex: 1 },
      { name: 'Refrão', bar: null, blockIndex: 2 },
    ])
  })

  it('ignora blocos sem seção', () => {
    expect(listSections('Am  G\nletra\n\n[Final]\nC')).toEqual([{ name: 'Final', bar: null, blockIndex: 1 }])
  })

  it('inclui o compasso marcado na seção', () => {
    expect(listSections('[Refrão] @33\nC')).toEqual([{ name: 'Refrão', bar: 33, blockIndex: 0 }])
  })
})

describe('listChords', () => {
  it('lista acordes únicos na ordem em que aparecem', () => {
    expect(listChords(SHEET)).toEqual(['Am', 'G', 'F', 'C/E'])
  })
})

describe('listSectionSnippets', () => {
  it('devolve cada seção com o trecho até a próxima, sem as linhas vazias do fim', () => {
    expect(listSectionSnippets(SHEET)).toEqual([
      { header: '[Intro]', snippet: '[Intro]\nAm  G' },
      { header: '[Verso]', snippet: '[Verso]\nAm        G\nQuando eu era criança\nF         C/E\nBrincava no quintal' },
      { header: '[Refrão]', snippet: '[Refrão]\nF    G    Am\nLá lá lá' },
    ])
  })

  it('usa a primeira ocorrência de uma seção repetida', () => {
    expect(listSectionSnippets('[Refrão]\nC\n\n[Verso]\nD\n[Refrão]\n')).toEqual([
      { header: '[Refrão]', snippet: '[Refrão]\nC' },
      { header: '[Verso]', snippet: '[Verso]\nD' },
    ])
  })

  it('cola a seção sem o compasso, que muda a cada repetição', () => {
    expect(listSectionSnippets('[Refrão] @9\nC\n\n[Refrão] @33\nD')).toEqual([{ header: '[Refrão]', snippet: '[Refrão]\nC' }])
  })

  it('ignora o que vem antes da primeira seção', () => {
    expect(listSectionSnippets('solto\n  [Final]  \nG')).toEqual([{ header: '[Final]', snippet: '[Final]\nG' }])
  })

  it('devolve lista vazia sem seções', () => {
    expect(listSectionSnippets('Am  G\nletra')).toEqual([])
  })
})
