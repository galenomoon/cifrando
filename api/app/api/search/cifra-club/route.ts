import { NextRequest, NextResponse } from 'next/server'

const SOLR_URL = 'https://solr.sscdn.co/cc/c7/'
const SOLR_HEADERS = {
  'Origin': 'https://www.cifraclub.com.br',
  'Referer': 'https://www.cifraclub.com.br/',
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5.2 Safari/605.1.15',
}

type SolrDoc = {
  txt: string
  art: string
  dns: string
  url: string
  imgm: string
  tipo: string
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')
  if (!query) return NextResponse.json({ error: 'Informe no parâmetro q o nome da música ou do artista' }, { status: 400 })

  try {
    const params = new URLSearchParams({ q: query, limit: '10' })
    const response = await fetch(`${SOLR_URL}?${params}`, { headers: SOLR_HEADERS })
    const data = await response.json()

    const docs: SolrDoc[] = (data?.response?.docs ?? [])
      .filter((doc: SolrDoc) => doc.tipo === '2')
      .map(({ txt, art, dns, url, imgm }: SolrDoc) => ({ txt, art, dns, url, imgm }))

    return NextResponse.json({ docs })
  } catch {
    return NextResponse.json({ error: 'Falha ao buscar no Cifra Club' }, { status: 500 })
  }
}
