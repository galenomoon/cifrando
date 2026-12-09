import { useLiveQuery } from 'dexie-react-hooks'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { PageHeader } from '../../components/page-header'
import { clearHistory, listHistory } from '../../database/history-repository'
import { HistoryRow } from './_components/history-row'
import { groupHistoryByDay } from './_utils/group-history-by-day'

export function HistoricoPage() {
  const entries = useLiveQuery(() => listHistory(), [])
  const groups = groupHistoryByDay(entries ?? [])
  return (
    <PageContainer>
      <div className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <PageHeader title="Histórico" description="Todas as cifras que você abriu neste aparelho, salvas ou não." />
        </div>
        {entries && entries.length > 0 && (
          <button type="button" onClick={() => clearHistory()} className="mb-3.5 h-9 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover hover:text-text">
            Limpar
          </button>
        )}
      </div>
      {entries?.length === 0 && <EmptyState title="Nada aberto ainda" description="As cifras que você abrir, da biblioteca ou do Cifra Club, aparecem aqui." />}
      {groups.map(group => (
        <section key={group.label} aria-label={group.label} className="mb-4">
          <h2 className="px-1.5 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-text-faint uppercase first-letter:uppercase">{group.label}</h2>
          {group.entries.map(entry => (
            <HistoryRow key={entry.key} entry={entry} />
          ))}
        </section>
      ))}
    </PageContainer>
  )
}
