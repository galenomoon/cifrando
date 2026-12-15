import type { LinkPreview } from './inject-link-preview'

const BANNER_PATH = '/link-preview-banner.jpg'
const BANNER_SIZE = { width: 1200, height: 630 }
const TITLE = 'Cifrando: cifras e repertórios prontos para o palco'
const DESCRIPTION =
  'Grátis, sem anúncios e sem cadastro. Busque no Cifra Club, monte repertórios, toque no modo palco, transponha e componha. Funciona offline no Android, iPhone, Mac, Windows e navegador.'
const BANNER_ALT = 'Cifrando: app de cifras e repertórios para Android, iPhone, Mac, Windows e navegador'

export function describeDownloadPagePreview(origin: string): LinkPreview {
  const pageUrl = `${origin}/baixar`
  const imageUrl = `${origin}${BANNER_PATH}`
  return {
    documentTitle: 'Baixar o Cifrando · grátis para Android, iPhone, Mac e Windows',
    title: TITLE,
    description: DESCRIPTION,
    pageUrl,
    contentType: 'website',
    image: { url: imageUrl, alt: BANNER_ALT, size: BANNER_SIZE },
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Cifrando',
      description: DESCRIPTION,
      applicationCategory: 'MusicApplication',
      operatingSystem: 'Android, iOS, macOS, Windows, Web',
      inLanguage: 'pt-BR',
      url: pageUrl,
      downloadUrl: pageUrl,
      image: imageUrl,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
    },
  }
}
