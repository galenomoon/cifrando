import { escapeHtml } from './escape-html'

type PreviewImage = {
  url: string
  alt: string
  size: { width: number; height: number } | null
}

export type LinkPreview = {
  documentTitle: string
  title: string
  description: string
  pageUrl: string
  contentType: 'music.song' | 'website'
  image: PreviewImage
  structuredData: Record<string, unknown> | null
}

const TITLE_TAG_RE = /<title>[^<]*<\/title>/
const TAG_SEPARATOR = '\n    '

function listImageSizeProperties(size: PreviewImage['size']): [string, string, string][] {
  if (!size) return []
  return [
    ['property', 'og:image:width', String(size.width)],
    ['property', 'og:image:height', String(size.height)],
  ]
}

function buildMetaTags({ title, description, pageUrl, contentType, image }: LinkPreview) {
  const properties: [string, string, string][] = [
    ['name', 'description', description],
    ['property', 'og:type', contentType],
    ['property', 'og:site_name', 'Cifrando'],
    ['property', 'og:locale', 'pt_BR'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', pageUrl],
    ['property', 'og:image', image.url],
    ['property', 'og:image:alt', image.alt],
    ...listImageSizeProperties(image.size),
    ['name', 'twitter:card', image.size ? 'summary_large_image' : 'summary'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image.url],
    ['name', 'twitter:image:alt', image.alt],
  ]
  return properties.map(([attribute, key, value]) => `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`)
}

function buildStructuredDataTag(structuredData: LinkPreview['structuredData']) {
  if (!structuredData) return []
  return [`<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>`]
}

export function injectLinkPreview(indexHtml: string, preview: LinkPreview) {
  const tags = [
    `<title>${escapeHtml(preview.documentTitle)}</title>`,
    `<link rel="canonical" href="${escapeHtml(preview.pageUrl)}" />`,
    ...buildMetaTags(preview),
    ...buildStructuredDataTag(preview.structuredData),
  ]
  return indexHtml.replace(TITLE_TAG_RE, tags.join(TAG_SEPARATOR))
}
