import { useCallback, useEffect, useState } from 'react'
import { listSongViewers } from '../services/song-sharing-api'
import type { SongCollaborator } from '../services/song-sharing-api'
import { describeActionError } from '../utils/describe-action-error'

type SongViewersState = { status: 'loading' } | { status: 'ready'; viewers: SongCollaborator[] } | { status: 'failed'; message: string }

const OFFLINE_MESSAGE = 'Sem conexão: convidar pessoas precisa de internet'

export function useSongViewers(songId: string) {
  const [state, setState] = useState<SongViewersState>({ status: 'loading' })
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCurrent = true
    listSongViewers(songId)
      .then(viewers => {
        if (isCurrent) setState({ status: 'ready', viewers })
      })
      .catch((error: unknown) => {
        if (isCurrent) setState({ status: 'failed', message: describeActionError(error, OFFLINE_MESSAGE) })
      })
    return () => {
      isCurrent = false
    }
  }, [songId, reloadCount])

  const reloadViewers = useCallback(() => setReloadCount(count => count + 1), [])
  return { state, reloadViewers }
}
