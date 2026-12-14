import { beforeEach, describe, expect, it } from 'vitest'
import { forgetOpenTabs, openTab, readOpenTabs } from '../stores/open-tabs-store'
import { moveDroppedTab } from './move-dropped-tab'

function dropTab(activeKey: string, overKey: string | null) {
  moveDroppedTab({ active: { id: activeKey }, over: overKey ? { id: overKey } : null } as Parameters<typeof moveDroppedTab>[0])
}

describe('soltar uma aba arrastada', () => {
  beforeEach(() => {
    forgetOpenTabs()
    for (const key of ['a', 'b', 'c']) openTab({ key, path: `/${key}`, title: key })
  })

  it('leva a aba para o lugar de onde foi solta', () => {
    dropTab('a', 'c')
    expect(readOpenTabs().map(tab => tab.key)).toEqual(['b', 'c', 'a'])
    dropTab('a', 'b')
    expect(readOpenTabs().map(tab => tab.key)).toEqual(['a', 'b', 'c'])
  })

  it('soltar fora da barra ou no mesmo lugar não muda nada', () => {
    dropTab('a', null)
    dropTab('a', 'a')
    expect(readOpenTabs().map(tab => tab.key)).toEqual(['a', 'b', 'c'])
  })
})
