import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

const CIFRACLUB_ORIGIN = 'https://www.cifraclub.com.br/'
const FETCH_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.5.2 Safari/605.1.15',
  'Accept': 'text/html',
}

function extractKey($: cheerio.CheerioAPI): string {
  const tomLink = $('.cifra_tom a').first().text().trim()
  if (tomLink) return tomLink

  const tomText = $('.cifra_tom').text()
  const match = tomText.match(/Tom:\s*([A-G][#b]?m?)/)
  return match?.[1] ?? ''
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

    const content = $('.cifra_cnt pre').first().text()
    if (!content) return NextResponse.json({ error: 'Cifra não encontrada na página' }, { status: 422 })

    const title = $('h1').first().text().trim()
    const artist = $('h2 a').first().text().trim()
    const key = extractKey($)

    return NextResponse.json({ title, artist, key, content })
  } catch {
    return NextResponse.json({ error: 'Falha ao importar cifra' }, { status: 500 })
  }
}
