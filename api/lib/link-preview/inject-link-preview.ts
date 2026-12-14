import { escapeHtml } from './escape-html'

export type LinkPreview = {
  title: string
  description: string
  imageUrl: string
  pageUrl: string
}

const TITLE_TAG_RE = /<title>[^<]*<\/title>/

function buildPreviewTags({ title, description, imageUrl, pageUrl }: LinkPreview) {
  const properties: [string, string, string][] = [
    ['property', 'og:type', 'music.song'],
    ['property', 'og:site_name', 'Cifrando'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:image', imageUrl],
    ['property', 'og:url', pageUrl],
    ['name', 'description', description],
    ['name', 'twitter:card', 'summary'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', imageUrl],
  ]
  return properties.map(([attribute, key, value]) => `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`).join('\n    ')
}

export function injectLinkPreview(indexHtml: string, preview: LinkPreview) {
  return indexHtml.replace(TITLE_TAG_RE, `<title>${escapeHtml(preview.title)} · Cifrando</title>\n    ${buildPreviewTags(preview)}`)
}
