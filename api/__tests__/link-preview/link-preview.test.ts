import { describeDownloadPagePreview } from '@/lib/link-preview/describe-download-page-preview'
import { describePublicSongPreview } from '@/lib/link-preview/describe-public-song-preview'
import { injectLinkPreview } from '@/lib/link-preview/inject-link-preview'

const INDEX_HTML = '<html><head>\n    <title>Cifrando</title>\n  </head><body></body></html>'

const SONG = {
  id: 'minha',
  title: 'Aquarela',
  originalKey: 'G',
  content: 'G  C\nNuma folha qualquer\nEu desenho um sol',
  user: { artistName: 'Ana Lima', username: 'ana', avatar: { updatedAt: new Date(1000) } },
}

describe('prévia do link de uma música pública', () => {
  it('usa a foto de quem fez, o nome da música e um trecho da letra', () => {
    expect(describePublicSongPreview(SONG, 'https://cifrando.app')).toEqual({
      documentTitle: 'Aquarela · Cifrando',
      title: 'Aquarela',
      description: 'por Ana Lima · Tom G — Numa folha qualquer / Eu desenho um sol',
      pageUrl: 'https://cifrando.app/p/minha',
      contentType: 'music.song',
      image: { url: 'https://cifrando.app/api/public/users/ana/avatar?v=1000', alt: 'Foto de Ana Lima', size: null },
      structuredData: null,
    })
  })

  it('sem foto usa o ícone do app e sem letra nem tom mostra só o autor', () => {
    const preview = describePublicSongPreview({ ...SONG, originalKey: '', content: null, user: { ...SONG.user, avatar: null } }, 'https://cifrando.app')
    expect(preview.image.url).toBe('https://cifrando.app/pwa-512x512.png')
    expect(preview.description).toBe('por Ana Lima')
  })

  it('coloca as meta tags no lugar do título, escapando o texto', () => {
    const html = injectLinkPreview(INDEX_HTML, {
      documentTitle: 'Rock & "Roll" <3 · Cifrando',
      title: 'Rock & "Roll" <3',
      description: "d'água",
      pageUrl: 'https://x/p/1',
      contentType: 'music.song',
      image: { url: 'https://x/a.png', alt: 'Foto', size: null },
      structuredData: null,
    })
    expect(html).toContain('<title>Rock &amp; &quot;Roll&quot; &lt;3 · Cifrando</title>')
    expect(html).toContain('<link rel="canonical" href="https://x/p/1" />')
    expect(html).not.toContain('og:image:width')
    expect(html).not.toContain('application/ld+json')
    expect(html).toContain('<meta property="og:title" content="Rock &amp; &quot;Roll&quot; &lt;3" />')
    expect(html).toContain('<meta property="og:description" content="d&#39;água" />')
    expect(html).toContain('<meta property="og:image" content="https://x/a.png" />')
    expect(html).toContain('<meta name="twitter:card" content="summary" />')
  })

  it('a página de download tem banner grande, descrição que tranquiliza e dados estruturados do app', () => {
    const html = injectLinkPreview(INDEX_HTML, describeDownloadPagePreview('https://cifrando.app'))
    expect(html).toContain('<meta property="og:url" content="https://cifrando.app/baixar" />')
    expect(html).toContain('<meta property="og:image" content="https://cifrando.app/link-preview-banner.jpg" />')
    expect(html).toContain('<meta property="og:image:width" content="1200" />')
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />')
    expect(html).toMatch(/<meta name="description" content="Grátis, sem anúncios e sem cadastro\./)
    const structuredData = JSON.parse(html.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1])
    expect(structuredData).toMatchObject({ '@type': 'SoftwareApplication', name: 'Cifrando', offers: { price: '0', priceCurrency: 'BRL' } })
  })

  it('escapa o fim de script dentro dos dados estruturados', () => {
    const html = injectLinkPreview(INDEX_HTML, { ...describeDownloadPagePreview('https://x'), structuredData: { name: '</script><b>' } })
    expect(html).toContain('{"name":"\\u003c/script>\\u003cb>"}')
  })
})
