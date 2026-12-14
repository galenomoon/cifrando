import { SYNC_QUEUE_KIND_LABELS } from '../constants/sync-queue-kind-labels'
import { useSyncQueue } from '../hooks/use-sync-queue'

export function SyncQueueList() {
  const entries = useSyncQueue()
  if (entries.length === 0) return null
  return (
    <section aria-label="Fila de envio" className="mb-4">
      <h3 className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-text-faint">Fila de envio</h3>
      <ul className="max-h-48 overflow-y-auto rounded border border-border">
        {entries.map(entry => (
          <li key={entry.key} className="flex items-baseline justify-between gap-3 border-b border-border px-2.5 py-1.5 text-[13px] last:border-b-0">
            <span className="truncate text-text">{entry.title}</span>
            <span className="shrink-0 text-[12px] text-text-muted">{SYNC_QUEUE_KIND_LABELS[entry.kind]}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
