import { Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { EmptyState } from '../../components/empty-state'
import { HeaderActionButton } from '../../components/header-action-button'
import { PageContainer } from '../../components/page-container'
import { PageHeader } from '../../components/page-header'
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
      <PageHeader
        title="Repertórios"
        description="Monte o show aqui. No palco, uma música leva à próxima."
        action={<HeaderActionButton icon={Plus} label="Novo repertório" isPrimary onPress={createAndOpenSetlist} />}
      />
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
