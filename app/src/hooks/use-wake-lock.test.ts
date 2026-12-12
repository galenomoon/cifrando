import { Capacitor } from '@capacitor/core'
import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useWakeLock } from './use-wake-lock'

const keepAwakePlugin = vi.hoisted(() => ({ keepAwake: vi.fn(), allowSleep: vi.fn() }))

vi.mock('@capacitor-community/keep-awake', () => ({ KeepAwake: keepAwakePlugin }))

function createSentinel(release = vi.fn().mockResolvedValue(undefined)) {
  return { release }
}

function stubWakeLock(request: ReturnType<typeof vi.fn>) {
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } })
}

function stubVisibility(visibilityState: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: visibilityState })
}

async function flushPromises() {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('tela sempre acesa no palco', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'wakeLock')
    Reflect.deleteProperty(document, 'visibilityState')
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  it('no APK segura a tela acesa e libera ao sair, ignorando falhas', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    keepAwakePlugin.keepAwake.mockRejectedValue(new Error('sem plugin'))
    keepAwakePlugin.allowSleep.mockRejectedValue(new Error('sem plugin'))
    const { unmount } = renderHook(() => useWakeLock())
    expect(keepAwakePlugin.keepAwake).toHaveBeenCalled()
    unmount()
    expect(keepAwakePlugin.allowSleep).toHaveBeenCalled()
    await flushPromises()
  })

  it('no navegador pede a trava de tela, renova ao voltar para a aba e libera ao sair', async () => {
    const sentinel = createSentinel(vi.fn().mockRejectedValue(new Error('já liberada')))
    const request = vi.fn().mockResolvedValue(sentinel)
    stubWakeLock(request)
    stubVisibility('visible')
    const { unmount } = renderHook(() => useWakeLock())
    await flushPromises()
    document.dispatchEvent(new Event('visibilitychange'))
    await flushPromises()
    expect(request).toHaveBeenCalledTimes(2)
    expect(request).toHaveBeenCalledWith('screen')
    unmount()
    expect(sentinel.release).toHaveBeenCalledTimes(1)
    await flushPromises()
  })

  it('com a aba escondida ou sem suporte, não pede nada', async () => {
    const request = vi.fn()
    stubVisibility('hidden')
    renderHook(() => useWakeLock()).unmount()
    stubWakeLock(request)
    renderHook(() => useWakeLock()).unmount()
    await flushPromises()
    expect(request).not.toHaveBeenCalled()
  })

  it('se sair antes da trava chegar, libera assim que ela chega', async () => {
    const sentinel = createSentinel()
    stubWakeLock(vi.fn().mockResolvedValue(sentinel))
    stubVisibility('visible')
    renderHook(() => useWakeLock()).unmount()
    await flushPromises()
    expect(sentinel.release).toHaveBeenCalled()
  })

  it('se o navegador recusar a trava, segue sem ela', async () => {
    stubWakeLock(vi.fn().mockRejectedValue(new Error('recusado')))
    stubVisibility('visible')
    renderHook(() => useWakeLock()).unmount()
    const { unmount } = renderHook(() => useWakeLock())
    await flushPromises()
    expect(() => unmount()).not.toThrow()
  })
})
