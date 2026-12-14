import { buildShareableUrl } from '../services/api-origin'
import { showToast } from '../stores/toast-store'

export async function copyPublicSongLink(songId: string, message = 'Link público copiado') {
  const link = buildShareableUrl(`/p/${songId}`)
  await navigator.clipboard?.writeText(link).catch(() => undefined)
  showToast(message)
}
