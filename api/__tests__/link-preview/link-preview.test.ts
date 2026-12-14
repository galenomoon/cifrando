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
      title: 'Aquarela',
      description: 'por Ana Lima · Tom G — Numa folha qualquer / Eu desenho um sol',
      imageUrl: 'https://cifrando.app/api/public/users/ana/avatar?v=1000',
      pageUrl: 'https://cifrando.app/p/minha',
    })
  })

  it('sem foto usa o ícone do app e sem letra nem tom mostra só o autor', () => {
    const preview = describePublicSongPreview({ ...SONG, originalKey: '', content: null, user: { ...SONG.user, avatar: null } }, 'https://cifrando.app')
    expect(preview.imageUrl).toBe('https://cifrando.app/pwa-512x512.png')
    expect(preview.description).toBe('por Ana Lima')
  })

  it('coloca as meta tags no lugar do título, escapando o texto', () => {
    const html = injectLinkPreview(INDEX_HTML, { title: 'Rock & "Roll" <3', description: "d'água", imageUrl: 'https://x/a.png', pageUrl: 'https://x/p/1' })
    expect(html).toContain('<title>Rock &amp; &quot;Roll&quot; &lt;3 · Cifrando</title>')
    expect(html).toContain('<meta property="og:title" content="Rock &amp; &quot;Roll&quot; &lt;3" />')
    expect(html).toContain('<meta property="og:description" content="d&#39;água" />')
    expect(html).toContain('<meta property="og:image" content="https://x/a.png" />')
    expect(html).toContain('<meta name="twitter:card" content="summary" />')
  })
})
