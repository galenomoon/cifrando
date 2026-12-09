import type { ViewerSong } from '../components/song-viewer/viewer-song'

export function readNotesSongId(song: ViewerSong) {
  if (!song.isSaved && !song.setlistItemId) return null
  return song.preferenceKey
}
