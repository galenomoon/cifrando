import { Search } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { PageHeader } from '../../components/page-header'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'

export function BibliotecaPage() {
  return (
    <PageContainer>
      <PageHeader title="Biblioteca" description="Abre na hora, com ou sem internet." />
      <Link
        to="/buscar"
        className="my-1 flex h-11 w-full items-center gap-2.5 rounded-xl bg-surface-hover px-3.5 text-[15px] text-text-faint"
      >
        <Search size={18} strokeWidth={ICON_STROKE_WIDTH} />
        Buscar música ou artista
      </Link>
      <EmptyState
        title="Biblioteca vazia"
        description="Busque uma música e toque em Salvar. Ela fica neste aparelho e abre mesmo sem internet."
      />
    </PageContainer>
  )
}
