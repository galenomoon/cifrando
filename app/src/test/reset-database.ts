import { database } from '../database/cifrando-database'
import { forgetOpenTabs } from '../stores/open-tabs-store'
import { forgetPreviewSongs } from '../stores/preview-songs-store'

export async function resetDatabase() {
  forgetPreviewSongs()
  forgetOpenTabs()
  await database.delete()
  await database.open()
}
