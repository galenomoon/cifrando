import { buildCifraClubUrl } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMatch } from 'react-router'
import type { ViewerSong } from '../components/song-viewer/viewer-song'
import { findSongById } from '../database/songs-repository'
import { convertLibrarySongToViewerSong, convertPreviewSongToViewerSong } from '../utils/to-viewer-song'
import { usePreviewSong } from './use-preview-song'

export const SAVED_SONG_ROUTE = '/musica/:songId'
export const CIFRA_CLUB_SONG_ROUTE = '/cifra-club/:artistSlug/:songSlug'

export function useOpenSong(): ViewerSong | null {
  const savedSongMatch = useMatch(SAVED_SONG_ROUTE)
  const previewMatch = useMatch(CIFRA_CLUB_SONG_ROUTE)
  const savedSongId = savedSongMatch?.params.songId ?? null
  const previewSourceUrl = previewMatch
    ? buildCifraClubUrl(previewMatch.params.artistSlug ?? '', previewMatch.params.songSlug ?? '')
    : null
  const savedSong = useLiveQuery(() => (savedSongId ? findSongById(savedSongId) : undefined), [savedSongId])
  const previewSong = usePreviewSong(previewSourceUrl)
  if (savedSong) return convertLibrarySongToViewerSong(savedSong)
  if (previewSong) return convertPreviewSongToViewerSong(previewSong)
  return null
}
