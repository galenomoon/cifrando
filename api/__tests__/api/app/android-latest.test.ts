import { GET as readLatestAndroidRelease } from '@/app/api/app/android/latest/route'

function stubGithub(response: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
}

describe('última versão do Android', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lê o build da última release e aponta para o APK daquele build', async () => {
    stubGithub({ ok: true, json: async () => ({ tag_name: 'build-60' }) })
    const response = await readLatestAndroidRelease()
    expect(await response.json()).toEqual({
      buildNumber: 60,
      version: '1.0.60',
      downloadUrl: 'https://github.com/galenomoon/cifrando-releases/releases/download/build-60/cifrando.apk',
    })
  })

  it('explica quando o GitHub não responde', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))
    const response = await readLatestAndroidRelease()
    expect(response.status).toBe(502)
    expect((await response.json()).error).toMatch(/GitHub/)
  })

  it('recusa tag fora do padrão', async () => {
    stubGithub({ ok: true, json: async () => ({ tag_name: 'v2' }) })
    expect((await readLatestAndroidRelease()).status).toBe(502)
  })
})
