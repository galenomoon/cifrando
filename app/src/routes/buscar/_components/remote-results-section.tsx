import type { ReactNode } from 'react'
import type { RemoteSearchState } from '../../../hooks/use-remote-search'
import { ResultSectionHeader } from './result-section-header'

type RemoteResultsSectionProps<Result> = {
  title: string
  search: RemoteSearchState<Result>
  emptyMessage: string
  offlineMessage: string
  errorMessage: string
  renderResult: (result: Result) => ReactNode
}

const MESSAGE_CLASS_NAME = 'mx-0.5 my-1.5 text-[13px] text-text-faint'

export function RemoteResultsSection<Result>({ title, search, emptyMessage, offlineMessage, errorMessage, renderResult }: RemoteResultsSectionProps<Result>) {
  if (search.status === 'idle') return null
  const spinner = search.status === 'loading' ? <span aria-label={`Buscando: ${title}`} className="size-3.5 animate-spin rounded-full border-2 border-surface-active border-t-text-muted" /> : null
  return (
    <section>
      <ResultSectionHeader title={title} aside={spinner} />
      {search.status === 'offline' && <p className={MESSAGE_CLASS_NAME}>{offlineMessage}</p>}
      {search.status === 'error' && <p className={MESSAGE_CLASS_NAME}>{errorMessage}</p>}
      {search.status === 'results' && search.results.length === 0 && <p className={MESSAGE_CLASS_NAME}>{emptyMessage}</p>}
      {search.status === 'results' && search.results.map(renderResult)}
    </section>
  )
}
