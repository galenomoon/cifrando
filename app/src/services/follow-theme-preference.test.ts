import { Capacitor } from '@capacitor/core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeThemePreference } from '../stores/theme-preference-store'
import { applyThemePreference, startFollowingThemePreference } from './follow-theme-preference'

const nativeShell = vi.hoisted(() => ({
  setStyle: vi.fn(),
  setBackgroundColor: vi.fn(),
  setTheme: vi.fn(),
}))

vi.mock('@capacitor/status-bar', () => ({
  Style: { Dark: 'DARK', Light: 'LIGHT' },
  StatusBar: { setStyle: nativeShell.setStyle, setBackgroundColor: nativeShell.setBackgroundColor },
}))

vi.mock('@tauri-apps/api/window', () => ({ getCurrentWindow: () => ({ setTheme: nativeShell.setTheme }) }))

function stubSystemScheme(isLight: boolean) {
  const changeListeners: (() => void)[] = []
  const media = { matches: isLight, addEventListener: (_event: string, listener: () => void) => changeListeners.push(listener) }
  vi.stubGlobal('matchMedia', () => media)
  return {
    changeTo(nextIsLight: boolean) {
      media.matches = nextIsLight
      changeListeners.forEach(listener => listener())
    },
  }
}

function readBrowserChromeColor() {
  return document.querySelector('meta[name="theme-color"]')?.getAttribute('content')
}

describe('tema do app', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="theme-color" content="#000000" />'
    nativeShell.setStyle.mockRejectedValue(new Error('sem barra de status'))
    nativeShell.setBackgroundColor.mockRejectedValue(new Error('sem barra de status'))
    nativeShell.setTheme.mockRejectedValue(new Error('sem permissão'))
  })

  afterEach(() => {
    changeThemePreference('system')
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.clearAllMocks()
    Reflect.deleteProperty(window, '__TAURI_INTERNALS__')
  })

  it('no modo sistema acompanha o claro e o escuro do aparelho', () => {
    const system = stubSystemScheme(true)
    startFollowingThemePreference()
    expect(document.documentElement.dataset.theme).toBe('system')
    expect(readBrowserChromeColor()).toBe('#f6f6f6')
    system.changeTo(false)
    expect(readBrowserChromeColor()).toBe('#262626')
  })

  it('a escolha manual vale mais que o sistema', () => {
    stubSystemScheme(false)
    startFollowingThemePreference()
    changeThemePreference('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(readBrowserChromeColor()).toBe('#f6f6f6')
  })

  it('sem suporte a media query fica no escuro', async () => {
    vi.stubGlobal('matchMedia', undefined)
    await applyThemePreference()
    expect(readBrowserChromeColor()).toBe('#262626')
  })

  it('no APK pinta a barra de status no tema e ignora falhas do aparelho', async () => {
    stubSystemScheme(false)
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true)
    changeThemePreference('light')
    await applyThemePreference()
    expect(nativeShell.setStyle).toHaveBeenCalledWith({ style: 'LIGHT' })
    expect(nativeShell.setBackgroundColor).toHaveBeenCalledWith({ color: '#f6f6f6' })
    changeThemePreference('dark')
    await applyThemePreference()
    expect(nativeShell.setStyle).toHaveBeenLastCalledWith({ style: 'DARK' })
  })

  it('no Mac a janela segue a escolha, ou o sistema quando não há escolha', async () => {
    stubSystemScheme(false)
    Object.assign(window, { __TAURI_INTERNALS__: {} })
    await applyThemePreference()
    expect(nativeShell.setTheme).toHaveBeenLastCalledWith(null)
    changeThemePreference('dark')
    await applyThemePreference()
    expect(nativeShell.setTheme).toHaveBeenLastCalledWith('dark')
  })
})
