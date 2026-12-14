import { canEditSetlist } from '@cifrando/core'
import { Eye, Play } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useRegisterTab } from '../../hooks/use-register-tab'
import { EmptyState } from '../../components/empty-state'
import { PageContainer } from '../../components/page-container'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { updateSetlist } from '../../database/setlists-repository'
import { useSetlistDetail } from '../../hooks/use-setlist-detail'
import { requestStageFullscreen } from '../../utils/enter-stage'
import { formatSongCount } from '../../utils/format-song-count'
import { PeopleButton } from './_components/people-button'
import { ReorderBar } from './_components/reorder-bar'
import { SetlistItems } from './_components/setlist-items'
import { SetlistTools } from './_components/setlist-tools'

export function RepertorioPage() {
  const { setlistId = '' } = useParams()
  const navigate = useNavigate()
  const detail = useSetlistDetail(setlistId)
  const [isReordering, setIsReordering] = useState(false)
  useRegisterTab(detail === null ? null : (detail?.setlist.name ?? 'Repertório'))
  if (detail === undefined) return null
  if (detail === null) return <EmptyState title="Repertório não encontrado" description="Ele pode ter sido apagado neste aparelho." />
  const { setlist, items, songCount } = detail
  const canEdit = canEditSetlist(setlist.role)
  const editorNames = setlist.members.filter(member => member.role !== 'viewer').map(member => member.artistName.split(' ')[0])

  function playFrom(itemIndex: number) {
    requestStageFullscreen()
    navigate(`/palco/${setlistId}/${itemIndex}`)
  }

  return (
    <PageContainer>
      <header className="flex flex-wrap items-end gap-3.5 pt-6 md:pt-8">
        <div className="min-w-[220px] flex-1">
          <input
            key={setlist.id}
            aria-label="Nome do repertório"
            defaultValue={setlist.name}
            readOnly={!canEdit}
            onChange={event => updateSetlist(setlist.id, { name: event.target.value.trim() || 'Sem nome' })}
            className="w-full rounded bg-transparent text-[26px] font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-accent md:text-[28px]"
          />
          <div className="mt-1 flex flex-wrap items-center gap-2.5 text-[13.5px] text-text-faint">
            <input
              type="date"
              aria-label="Data do show"
              value={setlist.eventDate ?? ''}
              readOnly={!canEdit}
              onChange={event => updateSetlist(setlist.id, { eventDate: event.target.value || null })}
              className="rounded bg-transparent text-text-faint outline-none [color-scheme:inherit] focus:text-text"
            />
            <span>{formatSongCount(songCount)}</span>
          </div>
        </div>
        <PeopleButton setlist={setlist} />
        <button
          type="button"
          disabled={songCount === 0}
          onClick={() => playFrom(0)}
          className="flex h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-interactive px-5 text-[15px] font-semibold text-on-interactive hover:brightness-110 disabled:opacity-40 md:w-auto"
        >
          <Play size={16} strokeWidth={ICON_STROKE_WIDTH} fill="currentColor" />
          Tocar
        </button>
      </header>
      {canEdit && <SetlistTools setlistId={setlist.id} setlistName={setlist.name} breakCount={items.filter(item => item.kind === 'break').length} />}
      {!canEdit && (
        <p className="mt-3.5 mb-1.5 flex items-center gap-2 rounded-lg border border-border bg-surface-secondary px-3 py-2.5 text-[12.5px] text-text-muted">
          <Eye size={15} strokeWidth={ICON_STROKE_WIDTH} />
          Você pode ler e tocar este repertório. Quem edita: {editorNames.join(', ')}.
        </p>
      )}
      {items.length === 0 && <EmptyState title="Repertório vazio" description="Toque em “+ Música” para buscar e adicionar. Cada toque adiciona no fim." />}
      {canEdit && items.length > 1 && <ReorderBar isReordering={isReordering} onToggle={() => setIsReordering(current => !current)} />}
      <SetlistItems items={items} members={setlist.members} canEdit={canEdit} isReordering={canEdit && isReordering} onPlayFrom={playFrom} />
      {items.some(item => item.transposeOverride !== null) && (
        <p className="mt-3.5 text-[12.5px] leading-normal text-text-faint">* tom definido só para este repertório. A música continua no tom salvo nela.</p>
      )}
    </PageContainer>
  )
}
