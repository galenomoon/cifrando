import { Capacitor } from '@capacitor/core'
import { afterEach, describe, expect, it, vi } from 'vitest'

const registerSW = vi.hoisted(() => vi.fn())

vi.mock('virtual:pwa-register', () => ({ registerSW }))

async function loadServiceWorkerRegistration(isNative: boolean) {
  vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(isNative)
  vi.resetModules()
  await import('./register-service-worker')
}

describe('service worker do PWA', () => {
  afterEach(() => {
    Reflect.deleteProperty(window, '__TAURI_INTERNALS__')
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  it('no navegador registra para funcionar offline', async () => {
    await loadServiceWorkerRegistration(false)
    expect(registerSW).toHaveBeenCalledWith({ immediate: true })
  })

  it('no APK não registra', async () => {
    await loadServiceWorkerRegistration(true)
    expect(registerSW).not.toHaveBeenCalled()
  })

  it('no app de Mac não registra', async () => {
    Object.assign(window, { __TAURI_INTERNALS__: {} })
    await loadServiceWorkerRegistration(false)
    expect(registerSW).not.toHaveBeenCalled()
  })
})
