import { NextRequest } from 'next/server'
import { GET } from '@/app/api/search/cifra-club/route'

const mockSolrResponse = {
  response: {
    docs: [
      { txt: 'Aquarela', art: 'Toquinho', dns: 'toquinho', url: 'aquarela', imgm: 'https://img.example.com/1.jpg', tipo: '2' },
      { txt: 'Toquinho', art: 'Toquinho', dns: 'toquinho', url: '', imgm: 'https://img.example.com/2.jpg', tipo: '1' },
      { txt: 'Coletânea', art: 'Toquinho', dns: 'toquinho', url: '', imgm: 'https://img.example.com/3.jpg', tipo: '6' },
    ],
  },
}

function makeRequest(q: string) {
  return new NextRequest(`http://localhost/api/search/cifra-club?q=${encodeURIComponent(q)}`)
}

describe('GET /api/search/cifra-club', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockSolrResponse,
    } as unknown as Response)
  })

  afterEach(() => vi.resetAllMocks())

  it('retorna 400 quando q está ausente', async () => {
    const req = new NextRequest('http://localhost/api/search/cifra-club')
    const res = await GET(req)
    expect(res.status).toBe(400)
  })

  it('filtra somente tipo 2 (músicas)', async () => {
    const res = await GET(makeRequest('aquarela'))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.docs).toHaveLength(1)
    expect(body.docs[0].txt).toBe('Aquarela')
  })

  it('retorna 500 quando o Solr falha', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('network error'))
    const res = await GET(makeRequest('aquarela'))
    expect(res.status).toBe(500)
  })
})
