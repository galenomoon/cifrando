import { NextRequest } from 'next/server'
import { GET } from '@/app/api/import/cifra-club/route'

const VALID_URL = 'https://www.cifraclub.com.br/toquinho/aquarela/'

const MOCK_HTML = `
<html>
  <body>
    <div class="cifra">
      <h1>Aquarela</h1>
      <h2><a href="/toquinho/">Toquinho</a></h2>
      <div class="cifra_tom">Tom: <a href="#">G</a></div>
    </div>
    <div class="cifra_cnt">
      <pre>Am        G
Verde que te quero verde</pre>
    </div>
  </body>
</html>
`

function makeRequest(url?: string) {
  const params = url ? `?url=${encodeURIComponent(url)}` : ''
  return new NextRequest(`http://localhost/api/import/cifra-club${params}`)
}

describe('GET /api/import/cifra-club', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () => MOCK_HTML,
    } as unknown as Response)
  })

  afterEach(() => jest.resetAllMocks())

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

  it('retorna 422 quando a página não contém cifra', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      text: async () => '<html><body><h1>Não encontrado</h1></body></html>',
    } as unknown as Response)
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(422)
  })

  it('retorna 500 em falha de rede', async () => {
    ;(global.fetch as jest.Mock).mockRejectedValue(new Error('network'))
    const res = await GET(makeRequest(VALID_URL))
    expect(res.status).toBe(500)
  })
})
