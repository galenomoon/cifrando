import { describe, expect, it } from 'vitest'
import { computeSheetLayout } from './use-sheet-layout'

describe('computeSheetLayout', () => {
  it('no celular encolhe a letra até a linha mais longa caber, sem rolar para o lado', () => {
    expect(computeSheetLayout(358, 15, 'one', 45)).toEqual({ columnCount: 1, fontSize: 13 })
  })

  it('não passa de 12px: o que ainda não couber quebra a linha', () => {
    expect(computeSheetLayout(358, 15, 'one', 90)).toEqual({ columnCount: 1, fontSize: 12 })
  })

  it('mantém o tamanho escolhido quando tudo cabe', () => {
    expect(computeSheetLayout(900, 15, 'one', 45)).toEqual({ columnCount: 1, fontSize: 15 })
  })

  it('2 colunas só quando há largura para elas', () => {
    expect(computeSheetLayout(1200, 15, 'two', 45).columnCount).toBe(2)
    expect(computeSheetLayout(390, 15, 'two', 45).columnCount).toBe(1)
  })

  it('auto usa 2 colunas só se a linha mais longa cabe na meia largura sem encolher', () => {
    expect(computeSheetLayout(1200, 15, 'auto', 50)).toEqual({ columnCount: 2, fontSize: 15 })
    expect(computeSheetLayout(1200, 15, 'auto', 80).columnCount).toBe(1)
  })
})
