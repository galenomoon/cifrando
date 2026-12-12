import { afterEach, describe, expect, it, vi } from 'vitest'
import { requestStageFullscreen } from './enter-stage'

function stubFullscreen(requestFullscreen: (() => Promise<void>) | undefined, fullscreenElement: Element | null) {
  Object.defineProperty(document.documentElement, 'requestFullscreen', { configurable: true, value: requestFullscreen })
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: fullscreenElement })
}

describe('entrar no palco em tela cheia', () => {
  afterEach(() => {
    Reflect.deleteProperty(document.documentElement, 'requestFullscreen')
    Reflect.deleteProperty(document, 'fullscreenElement')
  })

  it('pede tela cheia e ignora quando o navegador recusa', async () => {
    const requestFullscreen = vi.fn().mockRejectedValue(new Error('recusado'))
    stubFullscreen(requestFullscreen, null)
    requestStageFullscreen()
    expect(requestFullscreen).toHaveBeenCalled()
    await Promise.resolve()
  })

  it('não pede de novo quando já está em tela cheia', () => {
    const requestFullscreen = vi.fn().mockResolvedValue(undefined)
    stubFullscreen(requestFullscreen, document.body)
    requestStageFullscreen()
    expect(requestFullscreen).not.toHaveBeenCalled()
  })

  it('segue sem tela cheia quando o navegador não suporta', () => {
    stubFullscreen(undefined, null)
    expect(() => requestStageFullscreen()).not.toThrow()
  })
})
