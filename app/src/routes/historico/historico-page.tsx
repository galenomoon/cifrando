import { useLiveQuery } from 'dexie-react-hooks'
import { Eraser } from 'lucide-react'
import { HeaderActionButton } from '../../components/header-action-button'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { PageHeader } from '../../components/page-header'
import { clearHistory, listHistory } from '../../database/history-repository'
import { HistoryRow } from '../../components/history-row'
import { groupHistoryByDay } from './_utils/group-history-by-day'

export function HistoricoPage() {
  const entries = useLiveQuery(() => listHistory(), [])
  const groups = groupHistoryByDay(entries ?? [])
  return (
    <PageContainer>
      <PageHeader
        title="Histórico"
        description="Todas as cifras que você abriu neste aparelho, salvas ou não."
        action={entries && entries.length > 0 ? <HeaderActionButton icon={Eraser} label="Limpar" onPress={() => clearHistory()} /> : null}
      />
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
