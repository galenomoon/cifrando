import { canPublishSong } from '@cifrando/core'
import { ArrowUpRight, ExternalLink, GitFork, Globe, GlobeLock, Link, ListPlus, PenLine, Trash } from 'lucide-react'
import { useState } from 'react'
import { useMatch, useNavigate } from 'react-router'
import type { LibrarySong } from '../database/library-song'
import { setSongPublic } from '../database/studio-repository'
import { useEditSong } from '../hooks/use-edit-song'
import { SAVED_SONG_ROUTE } from '../hooks/use-open-song'
import { closeSongMenu } from '../stores/song-menu-store'
import type { SongMenuRequest } from '../stores/song-menu-store'
import { showToast } from '../stores/toast-store'
import { copyPublicSongLink } from '../utils/copy-public-song-link'
import { AddToSetlistDialog } from './add-to-setlist-dialog'
import { RemoveSongDialog } from './remove-song-dialog'
import { SongMenuItem } from './song-menu-item'
import { SongMenuPanel } from './song-menu-panel'
import { SongMenuSeparator } from './song-menu-separator'

type SongMenuProps = {
  song: LibrarySong
  request: SongMenuRequest
}

type SongMenuView = 'actions' | 'setlists' | 'remove'

function describeEditLabel(song: LibrarySong, hasFork: boolean) {
  if (song.origin !== 'import') return 'Editar'
  if (hasFork) return 'Editar minha versão'
  return 'Criar minha versão'
}

export function SongMenu({ song, request }: SongMenuProps) {
  const navigate = useNavigate()
  const [view, setView] = useState<SongMenuView>('actions')
  const { existingFork, editSong } = useEditSong(song)
  const isViewingThisSong = useMatch(SAVED_SONG_ROUTE)?.params.songId === song.id

  function runAndClose(action: () => void) {
    closeSongMenu()
    action()
  }

  async function togglePublic() {
    closeSongMenu()
    await setSongPublic(song.id, !song.isPublic)
    if (song.isPublic) return showToast('Agora é privada: o link deixou de funcionar')
    await copyPublicSongLink(song.id, 'Agora é pública · link copiado')
  }

  if (view === 'setlists') return <AddToSetlistDialog songId={song.id} songTitle={song.title} onClose={closeSongMenu} />
  if (view === 'remove') return <RemoveSongDialog songId={song.id} songTitle={song.title} onClose={closeSongMenu} />

  return (
    <SongMenuPanel title={song.title} x={request.x} y={request.y} onClose={closeSongMenu}>
      {!isViewingThisSong && <SongMenuItem icon={ArrowUpRight} label="Abrir" onSelect={() => runAndClose(() => navigate(`/musica/${song.id}`))} />}
      <SongMenuItem icon={ListPlus} label="Adicionar a um repertório" onSelect={() => setView('setlists')} />
      <SongMenuSeparator />
      <SongMenuItem icon={PenLine} label={describeEditLabel(song, Boolean(existingFork))} onSelect={() => runAndClose(editSong)} />
      {existingFork && <SongMenuItem icon={GitFork} label="Abrir minha versão" onSelect={() => runAndClose(() => navigate(`/musica/${existingFork.id}`))} />}
      {song.forkOfId && <SongMenuItem icon={GitFork} label="Ver original" onSelect={() => runAndClose(() => navigate(`/musica/${song.forkOfId}`))} />}
      {canPublishSong(song.origin) && <SongMenuItem icon={song.isPublic ? GlobeLock : Globe} label={song.isPublic ? 'Tornar privada' : 'Tornar pública'} onSelect={togglePublic} />}
      {song.isPublic && <SongMenuItem icon={Link} label="Copiar link público" onSelect={() => runAndClose(() => copyPublicSongLink(song.id))} />}
      {song.origin === 'import' && song.sourceUrl && <SongMenuItem icon={ExternalLink} label="Abrir no Cifra Club" onSelect={() => runAndClose(() => window.open(song.sourceUrl ?? '', '_blank', 'noopener'))} />}
      <SongMenuSeparator />
      <SongMenuItem icon={Trash} label="Remover da biblioteca" isDanger onSelect={() => setView('remove')} />
    </SongMenuPanel>
  )
}
