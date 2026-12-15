import { NextRequest } from 'next/server'
import { GET as readDownloadPage } from '@/app/baixar/route'

vi.mock('@/lib/link-preview/read-app-index-html', () => ({
  readAppIndexHtml: async () => '<html><head><title>Cifrando</title></head><body><div id="root"></div></body></html>',
}))

describe('página de download com prévia do link', () => {
  it('devolve o app com o banner e a descrição para a prévia', async () => {
    const response = await readDownloadPage(new NextRequest('https://cifrando.app/baixar'))
    const html = await response.text()
    expect(response.headers.get('Content-Type')).toContain('text/html')
    expect(html).toContain('<meta property="og:title" content="Cifrando: cifras e repertórios prontos para o palco" />')
    expect(html).toContain('<meta property="og:image" content="https://cifrando.app/link-preview-banner.jpg" />')
    expect(html).toContain('<div id="root"></div>')
  })
})
