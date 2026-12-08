export type PreviewSong = {
  sourceUrl: string
  title: string
  artist: string
  originalKey: string
  content: string
}

const previewSongs = new Map<string, PreviewSong>()
const listeners = new Set<() => void>()

export function rememberPreviewSong(song: PreviewSong) {
  previewSongs.set(song.sourceUrl, song)
  listeners.forEach(notify => notify())
}

export function readPreviewSong(sourceUrl: string | null): PreviewSong | undefined {
  if (!sourceUrl) return undefined
  return previewSongs.get(sourceUrl)
}

export function subscribeToPreviewSongs(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function forgetPreviewSongs() {
  previewSongs.clear()
  listeners.forEach(notify => notify())
}
