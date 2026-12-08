import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { PageHeader } from '../../components/page-header'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { createSetlist } from '../../database/setlists-repository'
import { useSetlistSummaries } from '../../hooks/use-setlist-summaries'
import { formatEventDate } from '../../utils/format-event-date'
import { formatSongCount } from '../../utils/format-song-count'

const VISIBLE_TITLES = 4

export function RepertoriosPage() {
  const navigate = useNavigate()
  const setlists = useSetlistSummaries()

  async function createAndOpenSetlist() {
    const setlist = await createSetlist()
    navigate(`/repertorios/${setlist.id}`)
  }

  return (
    <PageContainer>
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <PageHeader title="Repertórios" description="Monte o show aqui. No palco, uma música leva à próxima." />
        </div>
        <button type="button" onClick={createAndOpenSetlist} className="mb-3.5 flex h-9 items-center gap-1.5 rounded-lg bg-interactive px-3 text-[13px] font-medium text-on-interactive hover:brightness-110">
          <Plus size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Novo repertório
        </button>
      </div>
      {setlists?.length === 0 && (
        <EmptyState title="Nenhum repertório ainda" description="Crie um repertório, adicione músicas e toque tudo em sequência no modo palco." />
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3 pt-2">
        {setlists?.map(setlist => (
          <Link key={setlist.id} to={`/repertorios/${setlist.id}`} className="flex flex-col gap-2.5 rounded-xl border border-border p-4 hover:border-text-faint">
            <span className="text-base font-semibold">{setlist.name}</span>
            <span className="flex flex-wrap gap-2.5 text-[12.5px] text-text-faint">
              <span>{formatEventDate(setlist.eventDate)}</span>
              <span>{formatSongCount(setlist.songCount)}</span>
            </span>
            {setlist.songCount > 0 && (
              <ol className="list-decimal pl-[18px] text-[13px] leading-relaxed text-text-muted">
                {setlist.songTitles.slice(0, VISIBLE_TITLES).map((title, index) => (
                  <li key={index}>{title}</li>
                ))}
                {setlist.songCount > VISIBLE_TITLES && <li className="-ml-[18px] list-none text-text-faint">+ {setlist.songCount - VISIBLE_TITLES}</li>}
              </ol>
            )}
          </Link>
        ))}
      </div>
    </PageContainer>
  )
}
