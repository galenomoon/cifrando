import { useEffect } from 'react'
import type { HistoryEntry } from '../database/history-entry'
import { recordHistoryEntry } from '../database/history-repository'

export function useRecordHistory(entry: Omit<HistoryEntry, 'openedAt'> | null) {
  const { key = '', kind = 'song', path = '', sourceUrl = null, title = '', artist = '' } = entry ?? {}

  useEffect(() => {
    if (!key) return
    recordHistoryEntry({ key, kind, path, sourceUrl, title, artist }).catch(() => undefined)
  }, [key, kind, path, sourceUrl, title, artist])
}
