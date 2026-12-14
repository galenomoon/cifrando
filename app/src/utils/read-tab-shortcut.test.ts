import { describe, expect, it } from 'vitest'
import { readTabShortcut } from './read-tab-shortcut'

function readShortcutFor(init: KeyboardEventInit) {
  return readTabShortcut(new KeyboardEvent('keydown', init))
}

describe('atalhos de aba como no Chrome', () => {
  it('Cmd/Ctrl+W fecha, Cmd+T cria e Cmd+Shift+T reabre', () => {
    expect(readShortcutFor({ key: 'w', metaKey: true })).toEqual({ kind: 'close' })
    expect(readShortcutFor({ key: 'W', ctrlKey: true })).toEqual({ kind: 'close' })
    expect(readShortcutFor({ key: 't', metaKey: true })).toEqual({ kind: 'create' })
    expect(readShortcutFor({ key: 'T', metaKey: true, shiftKey: true })).toEqual({ kind: 'reopen' })
  })

  it('Cmd+1 a Cmd+8 escolhem a aba pela posição e Cmd+9 vai para a última', () => {
    expect(readShortcutFor({ key: '1', metaKey: true })).toEqual({ kind: 'select', position: 0 })
    expect(readShortcutFor({ key: '8', metaKey: true })).toEqual({ kind: 'select', position: 7 })
    expect(readShortcutFor({ key: '9', ctrlKey: true })).toEqual({ kind: 'select', position: -1 })
    expect(readShortcutFor({ key: '0', metaKey: true })).toBeNull()
  })

  it('Ctrl+Tab, Cmd+Alt+setas e Cmd+Shift+colchetes trocam de aba', () => {
    expect(readShortcutFor({ key: 'Tab', ctrlKey: true })).toEqual({ kind: 'cycle', step: 1 })
    expect(readShortcutFor({ key: 'Tab', ctrlKey: true, shiftKey: true })).toEqual({ kind: 'cycle', step: -1 })
    expect(readShortcutFor({ key: 'ArrowRight', metaKey: true, altKey: true })).toEqual({ kind: 'cycle', step: 1 })
    expect(readShortcutFor({ key: 'ArrowLeft', metaKey: true, altKey: true })).toEqual({ kind: 'cycle', step: -1 })
    expect(readShortcutFor({ key: '}', code: 'BracketRight', metaKey: true, shiftKey: true })).toEqual({ kind: 'cycle', step: 1 })
    expect(readShortcutFor({ key: '{', code: 'BracketLeft', metaKey: true, shiftKey: true })).toEqual({ kind: 'cycle', step: -1 })
  })

  it('ignora teclas sem Cmd/Ctrl e combinações que não são de aba', () => {
    expect(readShortcutFor({ key: 'w' })).toBeNull()
    expect(readShortcutFor({ key: 'Tab' })).toBeNull()
    expect(readShortcutFor({ key: 'w', metaKey: true, altKey: true })).toBeNull()
    expect(readShortcutFor({ key: 'ArrowRight', metaKey: true, altKey: true, shiftKey: true })).toBeNull()
    expect(readShortcutFor({ key: 'w', ctrlKey: true, shiftKey: true })).toBeNull()
    expect(readShortcutFor({ key: 'k', metaKey: true })).toBeNull()
  })
})
