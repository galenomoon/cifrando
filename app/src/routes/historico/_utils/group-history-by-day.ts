import type { HistoryEntry } from '../../../database/history-entry'
import { describeHistoryDay } from './describe-history-day'

export type HistoryDayGroup = {
  label: string
  entries: HistoryEntry[]
}

export function groupHistoryByDay(entries: HistoryEntry[], now = Date.now()) {
  return entries.reduce<HistoryDayGroup[]>((groups, entry) => {
    const label = describeHistoryDay(entry.openedAt, now)
    const lastGroup = groups.at(-1)
    if (lastGroup?.label === label) {
      lastGroup.entries.push(entry)
      return groups
    }
    return [...groups, { label, entries: [entry] }]
  }, [])
}
