import { Capacitor } from '@capacitor/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type BackButtonListener = (event: { canGoBack: boolean }) => void

const nativeShell = vi.hoisted(() => ({
  backButtonListener: null as BackButtonListener | null,
  minimizeApp: vi.fn(),
  addListener: vi.fn(),
}))

vi.mock('@capacitor/app', () => ({
  App: { minimizeApp: nativeShell.minimizeApp, addListener: nativeShell.addListener },
}))

async function loadNativeShell(isNative: boolean) {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(isNative)
  vi.resetModules()
  await import('./configure-native-shell')
}

describe('casca nativa do APK', () => {
  beforeEach(() => {
    nativeShell.minimizeApp.mockRejectedValue(new Error('não minimizou'))
    nativeShell.addListener.mockImplementation((_eventName: string, listener: BackButtonListener) => {
      nativeShell.backButtonListener = listener
      return Promise.reject(new Error('sem ouvinte'))
    })
  })

  afterEach(() => {
    nativeShell.backButtonListener = null
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  it('o voltar do sistema na primeira tela minimiza o app', async () => {
    await loadNativeShell(true)
    expect(nativeShell.addListener).toHaveBeenCalledWith('backButton', expect.any(Function))
    nativeShell.backButtonListener?.({ canGoBack: false })
    expect(nativeShell.minimizeApp).toHaveBeenCalled()
  })

  it('no navegador não mexe em nada nativo', async () => {
    await loadNativeShell(false)
    expect(nativeShell.addListener).not.toHaveBeenCalled()
  })
})
