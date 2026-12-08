import { useEffect, useState } from 'react'
import { importCifraClubSong } from '../services/cifra-club-api'
import type { PreviewSong } from '../stores/preview-songs-store'
import { rememberPreviewSong } from '../stores/preview-songs-store'
import { describeRequestFailure } from '../utils/describe-request-failure'
import type { RequestFailure } from '../utils/describe-request-failure'
import { usePreviewSong } from './use-preview-song'

export type CifraClubPreviewState =
  | { status: 'loading' }
  | { status: 'ready'; song: PreviewSong }
  | { status: 'offline' }
  | { status: 'error' }

function describeFailureState(reason: RequestFailure): CifraClubPreviewState {
  if (reason === 'offline') return { status: 'offline' }
  return { status: 'error' }
}

export function useCifraClubPreview(sourceUrl: string, shouldFetch: boolean): CifraClubPreviewState {
  const previewSong = usePreviewSong(sourceUrl)
  const [failure, setFailure] = useState<{ sourceUrl: string; reason: RequestFailure } | null>(null)
  const hasPreview = previewSong !== undefined

  useEffect(() => {
    if (!shouldFetch || hasPreview) return
    const controller = new AbortController()
    importCifraClubSong(sourceUrl, controller.signal)
      .then(importedSong =>
        rememberPreviewSong({
          sourceUrl,
          title: importedSong.title,
          artist: importedSong.artist,
          originalKey: importedSong.key,
          content: importedSong.content,
        }),
      )
      .catch((error: unknown) => {
        const reason = describeRequestFailure(error)
        if (reason) setFailure({ sourceUrl, reason })
      })
    return () => controller.abort()
  }, [sourceUrl, shouldFetch, hasPreview])

  if (previewSong) return { status: 'ready', song: previewSong }
  if (failure?.sourceUrl === sourceUrl) return describeFailureState(failure.reason)
  return { status: 'loading' }
}
