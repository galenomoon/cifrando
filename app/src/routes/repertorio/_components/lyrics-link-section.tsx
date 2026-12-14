import { Presentation } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { createAudienceLink, disableAudienceLink } from '../../../services/setlist-sharing-api'
import { runSharingAction } from '../../../utils/run-sharing-action'
import { writeToClipboard } from '../../../utils/write-to-clipboard'

type LyricsLinkSectionProps = {
  setlistId: string
}

async function copyLyricsLink(setlistId: string) {
  await writeToClipboard(await createAudienceLink(setlistId))
}

export function LyricsLinkSection({ setlistId }: LyricsLinkSectionProps) {
  return (
    <section className="mb-5">
      <h3 className="mb-1 text-[12px] font-medium text-text-faint">Link do modo letra</h3>
      <p className="mb-2 text-[12.5px] leading-snug text-text-muted">Abre sem conta, na ordem do show, só com a letra. Bom pra mandar no grupo da sala.</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => runSharingAction(() => copyLyricsLink(setlistId), 'Link do modo letra copiado')}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-surface-hover text-[14px] font-medium hover:bg-surface-active"
        >
          <Presentation size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Copiar link do modo letra
        </button>
        <button type="button" onClick={() => runSharingAction(() => disableAudienceLink(setlistId), 'Link do modo letra desativado')} className="h-11 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover">
          Desativar
        </button>
      </div>
    </section>
  )
}
