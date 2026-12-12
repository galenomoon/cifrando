import { afterEach, describe, expect, it, vi } from 'vitest'
import { restoreWindowFromFloating } from './floating-window'

const fakeWindow = vi.hoisted(() => ({
  setAlwaysOnTop: vi.fn(),
  setVisibleOnAllWorkspaces: vi.fn(),
  setSize: vi.fn(),
}))

vi.mock('@tauri-apps/api/window', () => ({ getCurrentWindow: () => fakeWindow }))

describe('janela flutuante', () => {
  afterEach(() => vi.clearAllMocks())

  it('voltar ao normal sem ter flutuado não mexe no tamanho', async () => {
    await restoreWindowFromFloating()
    expect(fakeWindow.setAlwaysOnTop).toHaveBeenCalledWith(false)
    expect(fakeWindow.setVisibleOnAllWorkspaces).toHaveBeenCalledWith(false)
    expect(fakeWindow.setSize).not.toHaveBeenCalled()
  })
})
