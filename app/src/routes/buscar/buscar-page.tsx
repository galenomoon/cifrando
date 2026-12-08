import { Search } from 'lucide-react'
import { PageContainer } from '../../components/page-container'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'

export function BuscarPage() {
  return (
    <PageContainer>
      <div className="sticky top-0 bg-surface pt-3 pb-2">
        <label className="flex h-[46px] items-center gap-2.5 rounded-xl bg-surface-hover px-3 text-text-faint focus-within:ring-1 focus-within:ring-accent">
          <Search size={18} strokeWidth={ICON_STROKE_WIDTH} />
          <input
            type="search"
            autoFocus
            aria-label="Buscar"
            placeholder="Música, artista ou trecho"
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent text-base text-text outline-none"
          />
        </label>
      </div>
      <p className="mt-4 text-[12.5px] leading-normal text-text-faint">
        A busca olha primeiro na sua biblioteca, que funciona offline, e depois no Cifra Club.
      </p>
    </PageContainer>
  )
}
