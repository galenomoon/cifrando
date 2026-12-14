import { Link2 } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { buildInviteUrl, createInviteLink, revokeInviteLinks } from '../../../services/setlist-sharing-api'
import type { MemberRole } from '../../../services/setlist-sharing-api'
import { runSharingAction } from '../../../utils/run-sharing-action'
import { writeToClipboard } from '../../../utils/write-to-clipboard'
import { RolePicker } from './role-picker'

type InviteLinkSectionProps = {
  setlistId: string
}

async function copyInviteLink(setlistId: string, role: MemberRole) {
  await writeToClipboard(buildInviteUrl(await createInviteLink(setlistId, role)))
}

export function InviteLinkSection({ setlistId }: InviteLinkSectionProps) {
  const [linkRole, setLinkRole] = useState<MemberRole>('editor')
  const roleDescription = linkRole === 'editor' ? 'quem entrar edita' : 'quem entrar só lê'
  return (
    <section className="mb-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-[12px] font-medium text-text-faint">Link de convite</h3>
        <RolePicker label="Nível de quem entrar pelo link" role={linkRole} onChange={setLinkRole} />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => runSharingAction(() => copyInviteLink(setlistId, linkRole), `Link copiado · ${roleDescription}`)}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-interactive text-[14px] font-semibold text-on-interactive hover:brightness-110"
        >
          <Link2 size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Copiar link
        </button>
        <button type="button" onClick={() => runSharingAction(() => revokeInviteLinks(setlistId), 'Links antigos desativados')} className="h-11 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover">
          Desativar links
        </button>
      </div>
    </section>
  )
}
