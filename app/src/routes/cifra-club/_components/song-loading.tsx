import { PageContainer } from '../../../components/page-container'

const PLACEHOLDER_LINE_WIDTHS = ['w-1/3', 'w-2/3', 'w-1/4', 'w-3/5', 'w-1/3', 'w-1/2']

export function SongLoading() {
  return (
    <PageContainer>
      <div aria-label="Abrindo a cifra" className="animate-pulse pt-8">
        <div className="mb-2 h-7 w-1/2 rounded bg-surface-hover" />
        <div className="mb-8 h-4 w-1/4 rounded bg-surface-hover" />
        {PLACEHOLDER_LINE_WIDTHS.map((width, index) => (
          <div key={index} className={`mb-3 h-4 rounded bg-surface-secondary ${width}`} />
        ))}
      </div>
    </PageContainer>
  )
}
