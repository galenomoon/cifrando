import { Link } from 'react-router'
import { SongThumb } from '../../../components/song-thumb'
import type { HistoryEntry } from '../../../database/history-entry'
import { useSongMenuTrigger } from '../../../hooks/use-song-menu-trigger'

type HistoryRowProps = {
  entry: HistoryEntry
}

function formatOpenedTime(openedAt: number) {
  return new Date(openedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export function HistoryRow({ entry }: HistoryRowProps) {
  const songMenuTrigger = useSongMenuTrigger(entry.kind === 'song' ? entry.key : '')
  const originLabel = entry.kind === 'cifra-club' ? 'Cifra Club · não salva' : 'Biblioteca'
  return (
    <Link
      to={entry.path}
      {...songMenuTrigger}
      className="flex min-h-[58px] items-center gap-3 border-b border-border px-1.5 py-2 [-webkit-touch-callout:none] select-none hover:bg-surface-secondary"
    >
      <SongThumb title={entry.title} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{entry.title}</span>
        <span className="block truncate text-[12.5px] text-text-faint">
          {entry.artist} · {originLabel}
        </span>
      </span>
      <span className="font-mono text-[11.5px] text-text-faint">{formatOpenedTime(entry.openedAt)}</span>
    </Link>
  )
}
