import { NextRequest } from 'next/server'
import { GET } from '@/app/api/import/cifra-club/route'

const VALID_URL = 'https://www.cifraclub.com.br/toquinho/aquarela/'

const MOCK_HTML = `
<html>
  <body>
    <h1>Aquarela (Cifra verificada)</h1>
    <h2 data-desktop-size="titleDynamicUpStrongBase">Toquinho</h2>
    <button data-anchor="--chord-tone">G</button>
    <pre data-chord-content="true">​[Intro] G  C
Am        G
Verde que te quero verde</pre>
  </body>
</html>
`

function makeRequest(url?: string) {
  const params = url ? `?url=${encodeURIComponent(url)}` : ''
  return new NextRequest(`http://localhost/api/import/cifra-club${params}`)
}

describe('GET /api/import/cifra-club', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => MOCK_HTML,
    } as unknown as Response)
  })

  afterEach(() => vi.resetAllMocks())

  it('retorna 400 quando url está ausente', async () => {
    const res = await GET(makeRequest())
    expect(res.status).toBe(400)
  })

  it('retorna 400 quando url não é do cifraclub.com.br', async () => {
    const res = await GET(makeRequest('https://evil.com/page'))
    expect(res.status).toBe(400)
  })

  it('parseia e retorna título, artista, tom e conteúdo', async () => {
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.title).toBe('Aquarela')
    expect(body.artist).toBe('Toquinho')
    expect(body.key).toBe('G')
    expect(body.content).toContain('Verde que te quero verde')
  })

  it('limpa o selo do título e normaliza o conteúdo', async () => {
    const res = await GET(makeRequest(VALID_URL))
    const body = await res.json()
    expect(body.title).toBe('Aquarela')
    expect(body.content.startsWith('[Intro]\n        G  C\nAm        G')).toBe(true)
  })

  it('retorna 422 quando a página não contém cifra', async () => {
    ;(global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      text: async () => '<html><body><h1>Não encontrado</h1></body></html>',
    } as unknown as Response)
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(422)
  })

  it('retorna 500 em falha de rede', async () => {
    ;(global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('network'))
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(500)
  })
})
