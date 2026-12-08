import { database } from '../database/cifrando-database'
import { forgetPreviewSongs } from '../stores/preview-songs-store'

export async function resetDatabase() {
  forgetPreviewSongs()
  await database.delete()
  await database.open()
}
