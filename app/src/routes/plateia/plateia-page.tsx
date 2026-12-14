import { useParams } from 'react-router'
import { PublicResourceFailure } from '../../components/public-resource-failure'
import { usePublicResource } from '../../hooks/use-public-resource'
import { fetchAudienceSetlist } from '../../services/audience-api'
import { formatEventDate } from '../../utils/format-event-date'
import { AudienceSong } from './_components/audience-song'

export function PlateiaPage() {
  const { token = '' } = useParams()
  const state = usePublicResource(token, fetchAudienceSetlist)

  if (state.status === 'loading') return null
  if (state.status !== 'ready') {
    return (
      <PublicResourceFailure
        status={state.status}
        missingTitle="Link desativado"
        missingDescription="Este link não vale mais: peça um novo para quem montou o repertório."
        offlineDescription="Conecte-se para ver as letras do show."
      />
    )
  }
  const setlist = state.resource
  const songPositions = setlist.items.map((_item, index) => setlist.items.slice(0, index + 1).filter(candidate => candidate.kind === 'song').length)
  return (
    <main className="h-full overflow-y-auto bg-surface">
      <div className="mx-auto max-w-2xl px-5 pt-[calc(32px+env(safe-area-inset-top))] pb-16">
        <header className="mb-4">
          <h1 className="text-[30px] font-semibold tracking-tight">{setlist.name}</h1>
          {setlist.eventDate && <p className="mt-1 text-[14px] text-text-faint">{formatEventDate(setlist.eventDate)}</p>}
        </header>
        {setlist.items.map((item, index) => {
          if (item.kind === 'break') {
            return (
              <p key={item.id} className="py-4 text-center text-[12px] font-semibold tracking-[0.08em] text-text-faint uppercase">
                {item.label}
              </p>
            )
          }
          return <AudienceSong key={item.id} position={songPositions[index]} title={item.title} artist={item.artist} lyrics={item.lyrics} />
        })}
      </div>
    </main>
  )
}
