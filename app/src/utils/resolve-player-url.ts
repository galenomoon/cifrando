import type { MediaLink } from '@cifrando/core'
import { buildShareableUrl } from '../services/api-origin'

export function resolvePlayerUrl(link: MediaLink) {
  if (link.platform !== 'youtube') return link.embedUrl
  return buildShareableUrl(`/embed/youtube/${link.mediaId}`)
}
