import { collectLocalChanges } from './collect-local-changes'

export async function countPendingChanges() {
  const changes = await collectLocalChanges()
  return changes.songs.length + changes.preferences.length + changes.songNotes.length + changes.setlists.length + changes.setlistItems.length + changes.deletions.length
}
