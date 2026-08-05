import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

const CIFRACLUB_ORIGIN = 'https://www.cifraclub.com.br/'
const FETCH_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5.2 Safari/605.1.15',
  'Accept': 'text/html',
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url')

  if (!url) return NextResponse.json({ error: 'url é obrigatório' }, { status: 400 })
  if (!url.startsWith(CIFRACLUB_ORIGIN)) {
    return NextResponse.json({ error: 'URL deve ser do cifraclub.com.br' }, { status: 400 })
  }

  try {
    const response = await fetch(url, { headers: FETCH_HEADERS })
    const html = await response.text()
    const $ = cheerio.load(html)

    const content = $('pre[data-chord-content="true"]').first().text()
    if (!content) return NextResponse.json({ error: 'Cifra não encontrada na página' }, { status: 422 })

    const title = $('h1').first().text().trim()
    const artist = $('h2[data-desktop-size="titleDynamicUpStrongBase"]').first().text().trim()
    const key = $('button[data-anchor="--chord-tone"]').first().text().trim()

    return NextResponse.json({ title, artist, key, content })
  } catch {
    return NextResponse.json({ error: 'Falha ao importar cifra' }, { status: 500 })
  }
}
