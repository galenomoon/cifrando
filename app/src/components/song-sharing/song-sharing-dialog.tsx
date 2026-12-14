import { Link } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import type { LibrarySong } from '../../database/library-song'
import { setSongVisibility } from '../../database/studio-repository'
import { useSession } from '../../hooks/use-session'
import { openAccountDialog } from '../../stores/account-dialog-store'
import { copySongLink } from '../../utils/copy-song-link'
import { PrimaryButton } from '../primary-button'
import { SheetDialog } from '../sheet-dialog'
import { SongPeopleSection } from './song-people-section'
import { SongVisibilityOptions } from './song-visibility-options'

type SongSharingDialogProps = {
  song: LibrarySong
  onClose: () => void
}

const SIGN_IN_REASON = 'Com conta, suas músicas ficam no servidor e você pode compartilhar com quem quiser.'

export function SongSharingDialog({ song, onClose }: SongSharingDialogProps) {
  const session = useSession()

  return (
    <SheetDialog title="Compartilhar" description={song.title} onClose={onClose}>
      <SongVisibilityOptions value={song.visibility} onChange={visibility => setSongVisibility(song.id, visibility)} />
      {session === null && (
        <div className="mt-4 flex flex-col gap-2">
          <p className="text-[13px] text-text-muted">Entre na sua conta para o link funcionar e para convidar pessoas.</p>
          <PrimaryButton variant="secondary" onClick={() => openAccountDialog(SIGN_IN_REASON)}>
            Entrar
          </PrimaryButton>
        </div>
      )}
      {session && (
        <button type="button" onClick={() => copySongLink(song.id)} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-interactive text-[14px] font-semibold text-on-interactive hover:brightness-110">
          <Link size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Copiar link da música
        </button>
      )}
      {session && song.visibility === 'private' && <SongPeopleSection songId={song.id} />}
    </SheetDialog>
  )
}
