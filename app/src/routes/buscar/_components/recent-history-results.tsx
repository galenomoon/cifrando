import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { HistoryRow } from '../../../components/history-row'
import { listHistory } from '../../../database/history-repository'
import type { Setlist } from '../../../database/setlist'
import { HistoryCandidateRow } from './history-candidate-row'
import { ResultSectionHeader } from './result-section-header'

const RECENT_LIMIT = 15

type RecentHistoryResultsProps = {
  setlist: Setlist | null
}

export function RecentHistoryResults({ setlist }: RecentHistoryResultsProps) {
  const entries = useLiveQuery(() => listHistory(RECENT_LIMIT), [])
  if (!entries) return null
  if (entries.length === 0) {
    return (
      <p className="mt-4 text-[12.5px] leading-normal text-text-faint">
        A busca olha primeiro na sua biblioteca, que funciona offline, e depois no Cifra Club. As cifras que você abrir aparecem aqui.
      </p>
    )
  }
  return (
    <section aria-label="Abertas recentemente">
      <ResultSectionHeader
        title="Abertas recentemente"
        aside={
          <Link to="/historico" className="font-medium tracking-normal normal-case hover:text-text-muted">
            Ver tudo
          </Link>
        }
      />
      {entries.map(entry => (setlist ? <HistoryCandidateRow key={entry.key} entry={entry} setlist={setlist} /> : <HistoryRow key={entry.key} entry={entry} />))}
    </section>
  )
}
