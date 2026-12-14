import { afterEach, describe, expect, it, vi } from 'vitest'

async function importWithApiOrigin(origin: string) {
  vi.stubEnv('VITE_API_ORIGIN', origin)
  vi.resetModules()
  return import('./api-origin')
}

describe('links para compartilhar', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('no app do Mac e no APK usam o endereço do site, não o da janela', async () => {
    const { buildShareableUrl } = await importWithApiOrigin('https://cifrando.exemplo')
    expect(buildShareableUrl('/p/abc')).toBe('https://cifrando.exemplo/p/abc')
  })

  it('no navegador usam o próprio endereço da página', async () => {
    const { buildShareableUrl } = await importWithApiOrigin('')
    expect(buildShareableUrl('/p/abc')).toBe(`${window.location.origin}/p/abc`)
  })
})
