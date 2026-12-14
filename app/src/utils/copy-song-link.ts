import { buildShareableUrl } from '../services/api-origin'
import { showToast } from '../stores/toast-store'
import { writeToClipboard } from './write-to-clipboard'

export async function copySongLink(songId: string, message = 'Link copiado') {
  const link = buildShareableUrl(`/p/${songId}`)
  await writeToClipboard(link)
  showToast(message)
}
