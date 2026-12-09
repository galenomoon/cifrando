import { afterEach, describe, expect, it, vi } from 'vitest'
import { handleSystemBack } from './handle-system-back'

describe('voltar do sistema', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('com um painel aberto, fecha o painel e fica na mesma tela', () => {
    document.body.innerHTML = '<div role="dialog"></div>'
    const escapeListener = vi.fn()
    document.addEventListener('keydown', escapeListener)
    const historyBack = vi.spyOn(window.history, 'back')
    handleSystemBack(true, vi.fn())
    expect(escapeListener.mock.calls[0][0].key).toBe('Escape')
    expect(historyBack).not.toHaveBeenCalled()
    document.removeEventListener('keydown', escapeListener)
  })

  it('volta para a tela anterior dentro do app', () => {
    const historyBack = vi.spyOn(window.history, 'back').mockImplementation(() => undefined)
    const minimizeApp = vi.fn()
    handleSystemBack(true, minimizeApp)
    expect(historyBack).toHaveBeenCalled()
    expect(minimizeApp).not.toHaveBeenCalled()
  })

  it('na primeira tela, só minimiza: não fecha o app nem perde o estado', () => {
    const minimizeApp = vi.fn()
    handleSystemBack(false, minimizeApp)
    expect(minimizeApp).toHaveBeenCalled()
  })
})
