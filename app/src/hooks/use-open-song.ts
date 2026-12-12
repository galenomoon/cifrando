import { buildCifraClubUrl } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useMatch } from 'react-router'
import type { ViewerSong } from '../components/song-viewer/viewer-song'
import { database } from '../database/cifrando-database'
import { findSongForSetlist } from '../database/find-songs-for-setlist'
import { findSongById } from '../database/songs-repository'
import { convertLibrarySongToViewerSong, convertPreviewSongToViewerSong, convertSetlistSongToViewerSong } from '../utils/to-viewer-song'
import { usePreviewSong } from './use-preview-song'

export const SAVED_SONG_ROUTE = '/musica/:songId'
export const CIFRA_CLUB_SONG_ROUTE = '/cifra-club/:artistSlug/:songSlug'
export const SETLIST_SONG_ROUTE = '/repertorios/:setlistId/musica/:itemId'

function buildPreviewSourceUrl({ artistSlug = '', songSlug = '' }: { artistSlug?: string; songSlug?: string }) {
  return buildCifraClubUrl(artistSlug, songSlug)
}

async function findSetlistSong(itemId: string | null) {
  if (!itemId) return undefined
  const item = await database.setlistItems.get(itemId)
  if (!item?.songId) return undefined
  const song = await findSongForSetlist(item.songId)
  if (!song) return undefined
  return convertSetlistSongToViewerSong(song, item.id)
}

export function useOpenSong(): ViewerSong | null {
  const savedSongMatch = useMatch(SAVED_SONG_ROUTE)
  const previewMatch = useMatch(CIFRA_CLUB_SONG_ROUTE)
  const setlistSongMatch = useMatch(SETLIST_SONG_ROUTE)
  const savedSongId = savedSongMatch?.params.songId ?? null
  const setlistItemId = setlistSongMatch?.params.itemId ?? null
  const previewSourceUrl = previewMatch ? buildPreviewSourceUrl(previewMatch.params) : null
  const savedSong = useLiveQuery(() => (savedSongId ? findSongById(savedSongId) : undefined), [savedSongId])
  const setlistSong = useLiveQuery(() => findSetlistSong(setlistItemId), [setlistItemId])
  const previewSong = usePreviewSong(previewSourceUrl)
  if (savedSong) return convertLibrarySongToViewerSong(savedSong)
  if (setlistSong) return setlistSong
  if (previewSong) return convertPreviewSongToViewerSong(previewSong)
  return null
}
