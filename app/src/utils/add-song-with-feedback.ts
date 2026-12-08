import { addSongToSetlist } from '../database/setlists-repository'
import type { Setlist } from '../database/setlist'
import { showToast } from '../stores/toast-store'

export async function addSongToSetlistWithFeedback(setlist: Setlist, songId: string, songTitle: string) {
  const result = await addSongToSetlist(setlist.id, songId)
  if (result === 'already-in-setlist') return showToast(`${songTitle} já está em ${setlist.name}`)
  showToast(`${songTitle} → ${setlist.name}`)
}
