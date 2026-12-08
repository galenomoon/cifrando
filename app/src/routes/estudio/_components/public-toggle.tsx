import { Globe, Link } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { setSongPublic } from '../../../database/studio-repository'
import { showToast } from '../../../stores/toast-store'

type PublicToggleProps = {
  songId: string
  isPublic: boolean
}

async function copyPublicLink(songId: string) {
  const link = `${window.location.origin}/p/${songId}`
  await navigator.clipboard?.writeText(link).catch(() => undefined)
  showToast('Link público copiado')
}

export function PublicToggle({ songId, isPublic }: PublicToggleProps) {
  return (
    <span className="flex items-center gap-1">
      <button
        type="button"
        aria-pressed={isPublic}
        onClick={() => setSongPublic(songId, !isPublic)}
        className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] ${isPublic ? 'bg-text text-surface' : 'bg-surface-hover text-text-muted hover:text-text'}`}
      >
        <Globe size={15} strokeWidth={ICON_STROKE_WIDTH} />
        {isPublic ? 'Pública' : 'Privada'}
      </button>
      {isPublic && (
        <button type="button" aria-label="Copiar link público" title="Copiar link público" onClick={() => copyPublicLink(songId)} className="grid size-9 place-items-center rounded-lg text-text-muted hover:bg-surface-hover hover:text-text">
          <Link size={15} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      )}
    </span>
  )
}
