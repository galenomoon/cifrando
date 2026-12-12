import { Capacitor } from '@capacitor/core'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { playHapticTap } from './haptic-tap'

const impact = vi.hoisted(() => vi.fn())

vi.mock('@capacitor/haptics', () => ({ Haptics: { impact }, ImpactStyle: { Light: 'LIGHT' } }))

describe('toque háptico', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'vibrate')
    vi.clearAllMocks()
    vi.restoreAllMocks()
  })

  it('no APK usa o motor de vibração do aparelho e ignora falhas', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    impact.mockRejectedValue(new Error('sem motor'))
    playHapticTap()
    expect(impact).toHaveBeenCalledWith({ style: 'LIGHT' })
    await Promise.resolve()
  })

  it('no navegador vibra rapidinho quando dá', () => {
    const vibrate = vi.fn()
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate })
    playHapticTap()
    expect(vibrate).toHaveBeenCalledWith(8)
  })

  it('no navegador sem vibração não faz nada', () => {
    expect('vibrate' in navigator).toBe(false)
    expect(() => playHapticTap()).not.toThrow()
  })
})
