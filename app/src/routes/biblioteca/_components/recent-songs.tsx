import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { HistoryRow } from '../../../components/history-row'
import { listHistory } from '../../../database/history-repository'

const RECENT_SONG_LIMIT = 3

export function RecentSongs() {
  const entries = useLiveQuery(() => listHistory(RECENT_SONG_LIMIT), [])
  if (!entries?.length) return null
  return (
    <section aria-label="Recentes" className="mb-4">
      <div className="flex items-baseline justify-between px-1.5 pt-1 pb-1">
        <h2 className="text-[11px] font-semibold tracking-wider text-text-faint uppercase">Recentes</h2>
        <Link to="/historico" className="text-[12.5px] text-text-faint hover:text-text-muted">
          Ver tudo
        </Link>
      </div>
      {entries.map(entry => (
        <HistoryRow key={entry.key} entry={entry} />
      ))}
    </section>
  )
}
