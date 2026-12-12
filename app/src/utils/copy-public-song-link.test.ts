import { afterEach, describe, expect, it, vi } from 'vitest'
import { readCurrentToast } from '../stores/toast-store'
import { copyPublicSongLink } from './copy-public-song-link'

function stubClipboard(clipboard: Partial<Clipboard> | undefined) {
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true })
}

describe('copyPublicSongLink', () => {
  afterEach(() => stubClipboard(undefined))

  it('copia o link público e avisa', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    stubClipboard({ writeText })
    await copyPublicSongLink('abc')
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/p/abc`)
    expect(readCurrentToast()?.message).toBe('Link público copiado')
  })

  it('avisa mesmo quando o navegador recusa a área de transferência', async () => {
    stubClipboard({ writeText: vi.fn().mockRejectedValue(new Error('negado')) })
    await copyPublicSongLink('abc', 'Agora é pública')
    expect(readCurrentToast()?.message).toBe('Agora é pública')
  })

  it('avisa sem área de transferência disponível', async () => {
    stubClipboard(undefined)
    await copyPublicSongLink('xyz', 'Sem clipboard')
    expect(readCurrentToast()?.message).toBe('Sem clipboard')
  })
})
