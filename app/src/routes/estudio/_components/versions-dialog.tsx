import { useLiveQuery } from 'dexie-react-hooks'
import { SheetDialog } from '../../../components/sheet-dialog'
import type { SongVersionReason } from '../../../database/song-version'
import { listSongVersions, restoreSongVersion } from '../../../database/studio-repository'

type VersionsDialogProps = {
  songId: string
  onRestored: (restoredContent: string) => void
  onClose: () => void
}

const REASON_LABELS: Record<SongVersionReason, string> = {
  session: 'início de uma edição',
  conflict: 'perdeu para outro aparelho',
  restore: 'antes de restaurar',
  original: 'original do Cifra Club',
}

const VERSION_TIME_FORMATTER = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function VersionsDialog({ songId, onRestored, onClose }: VersionsDialogProps) {
  const versions = useLiveQuery(() => listSongVersions(songId), [songId])
  return (
    <SheetDialog title="Versões" description="Um retrato a cada edição. Restaurar guarda o texto atual antes: nada é apagado." onClose={onClose}>
      {versions?.length === 0 && <p className="text-[13px] text-text-faint">Nenhuma versão ainda.</p>}
      <ul className="flex flex-col">
        {versions?.map(version => (
          <li key={version.id} className="flex min-h-[52px] items-center gap-3 border-b border-border">
            <span className="min-w-0 flex-1">
              <span className="block text-[14px]">{VERSION_TIME_FORMATTER.format(version.createdAt)}</span>
              <span className="block truncate text-[12.5px] text-text-faint">
                {REASON_LABELS[version.reason]} · {version.content.split('\n').find(line => line.trim()) ?? ''}
              </span>
            </span>
            <button
              type="button"
              className="h-9 rounded-lg bg-surface-hover px-3 text-[13px] font-medium hover:bg-surface-active"
              onClick={async () => {
                await restoreSongVersion(version.id!)
                onRestored(version.content)
              }}
            >
              Restaurar
            </button>
          </li>
        ))}
      </ul>
    </SheetDialog>
  )
}
