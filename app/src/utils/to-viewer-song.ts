import type { ViewerSong } from '../components/song-viewer/viewer-song'
import type { LibrarySong } from '../database/library-song'
import type { PreviewSong } from '../stores/preview-songs-store'

export function convertLibrarySongToViewerSong(song: LibrarySong): ViewerSong {
  return {
    preferenceKey: song.id,
    origin: song.origin,
    title: song.title,
    artist: song.artist,
    originalKey: song.originalKey,
    content: song.content,
    sourceUrl: song.sourceUrl,
    isSaved: true,
    setlistItemId: null,
    mediaLinks: song.mediaLinks,
  }
}

export function convertSetlistSongToViewerSong(song: LibrarySong, setlistItemId: string): ViewerSong {
  return { ...convertLibrarySongToViewerSong(song), setlistItemId }
}

export function convertPreviewSongToViewerSong(song: PreviewSong): ViewerSong {
  return { ...song, origin: 'import', preferenceKey: song.sourceUrl, isSaved: false, setlistItemId: null, mediaLinks: [] }
}
