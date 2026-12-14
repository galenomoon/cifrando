import { useLiveQuery } from 'dexie-react-hooks'
import { Plus, Search } from 'lucide-react'
import { Link } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { listHistory } from '../database/history-repository'
import { useCreateSetlist } from '../hooks/use-create-setlist'
import { useLibrarySongs } from '../hooks/use-library-songs'
import { useSetlistSummaries } from '../hooks/use-setlist-summaries'
import { NewCompositionButton } from './new-composition-button'
import { SidebarGroup } from './sidebar-group'
import { SidebarGroupAction } from './sidebar-group-action'
import { SidebarHistoryLink } from './sidebar-history-link'
import { SidebarSetlistLink } from './sidebar-setlist-link'
import { SidebarSongLink } from './sidebar-song-link'

export function Sidebar() {
  const songs = useLibrarySongs()
  const setlists = useSetlistSummaries()
  const recentEntries = useLiveQuery(() => listHistory(5), [])
  const createAndOpenSetlist = useCreateSetlist()
  return (
    <aside aria-label="Barra lateral" className="hidden min-w-0 flex-col overflow-hidden border-r border-border bg-surface-secondary md:flex">
      <div className="flex items-center gap-2 px-3.5 pt-3 pb-2 font-semibold tracking-tight">
        <span className="grid size-[18px] place-items-center rounded-[5px] bg-interactive font-mono text-[11px] font-bold text-on-interactive">C</span>
        <span className="flex-1">Cifrando</span>
        <NewCompositionButton isCompact />
      </div>
      <Link
        to="/buscar"
        className="mx-2.5 mb-2.5 flex h-8 items-center gap-2 rounded-md bg-surface-hover px-2.5 text-[13px] text-text-faint hover:text-text-muted"
      >
        <Search size={15} strokeWidth={ICON_STROKE_WIDTH} />
        Buscar música
        <kbd className="ml-auto rounded border border-border px-1.5 font-mono text-[11px]">⌘K</kbd>
      </Link>
      <div className="flex-1 overflow-y-auto pb-4">
        {recentEntries && recentEntries.length > 0 && (
          <SidebarGroup title="Recentes">
            {recentEntries.map(entry => (
              <SidebarHistoryLink key={entry.key} entry={entry} />
            ))}
            <Link to="/historico" className="mx-1.5 flex h-[28px] items-center rounded-md pl-3.5 text-[12.5px] text-text-faint hover:bg-surface-hover hover:text-text-muted">
              Ver histórico
            </Link>
          </SidebarGroup>
        )}
        <SidebarGroup title="Biblioteca" count={songs?.length}>
          {songs?.length === 0 && <p className="px-3.5 py-1 text-[13px] text-text-faint">Nada salvo ainda.</p>}
          {songs?.map(song => (
            <SidebarSongLink key={song.id} songId={song.id} title={song.title} visibility={song.visibility} isOwnVersion={song.origin === 'fork'} />
          ))}
        </SidebarGroup>
        <SidebarGroup title="Repertórios" count={setlists?.length} action={<SidebarGroupAction icon={Plus} label="Criar repertório" onPress={createAndOpenSetlist} />}>
          {setlists?.length === 0 && <p className="px-3.5 py-1 text-[13px] text-text-faint">Nenhum repertório.</p>}
          {setlists?.map(setlist => (
            <SidebarSetlistLink key={setlist.id} setlistId={setlist.id} name={setlist.name} songCount={setlist.songCount} isShared={setlist.members.length > 1} role={setlist.role} />
          ))}
        </SidebarGroup>
      </div>
    </aside>
  )
}
