import { canPublishSong } from '@cifrando/core'
import { ArrowUpRight, ExternalLink, GitFork, Globe, GlobeLock, Headphones, Link, ListPlus, PenLine, TextCursorInput, Trash } from 'lucide-react'
import { useState } from 'react'
import { useMatch, useNavigate } from 'react-router'
import type { LibrarySong } from '../database/library-song'
import { setSongPublic, updateSongDraft } from '../database/studio-repository'
import { useEditSong } from '../hooks/use-edit-song'
import { SAVED_SONG_ROUTE } from '../hooks/use-open-song'
import { startInlineRename } from '../stores/inline-rename-store'
import { closeSongMenu } from '../stores/song-menu-store'
import type { SongMenuRequest } from '../stores/song-menu-store'
import { showToast } from '../stores/toast-store'
import { copyPublicSongLink } from '../utils/copy-public-song-link'
import { finishSongRename } from '../utils/finish-song-rename'
import { AddToSetlistDialog } from './add-to-setlist-dialog'
import { MediaLinksDialog } from './media-links-dialog'
import { RemoveSongDialog } from './remove-song-dialog'
import { RenameDialog } from './rename-dialog'
import { SongMenuItem } from './song-menu-item'
import { SongMenuPanel } from './song-menu-panel'
import { SongMenuSeparator } from './song-menu-separator'

type SongMenuProps = {
  song: LibrarySong
  request: SongMenuRequest
}

type SongMenuView = 'actions' | 'setlists' | 'remove' | 'rename' | 'media'

function describeEditLabel(song: LibrarySong, hasFork: boolean) {
  if (song.origin !== 'import') return 'Editar'
  if (hasFork) return 'Editar minha versão'
  return 'Criar minha versão'
}

export function SongMenu({ song, request }: SongMenuProps) {
  const navigate = useNavigate()
  const [view, setView] = useState<SongMenuView>('actions')
  const { existingFork, editSong } = useEditSong(song)
  const { sourceUrl } = song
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

  function startRenaming() {
    setView('rename')
    if (request.inlineRename) startInlineRename(request.inlineRename.key)
  }

  if (view === 'rename') {
    if (request.inlineRename && !request.inlineRename.hasMobileDialog) return null
    return (
      <div className={request.inlineRename ? 'md:hidden' : undefined}>
        <RenameDialog title="Renomear música" fieldLabel="Nome da música" currentName={song.title} onSave={title => updateSongDraft(song.id, { title })} onClose={finishSongRename} />
      </div>
    )
  }
  if (view === 'setlists') return <AddToSetlistDialog songId={song.id} songTitle={song.title} onClose={closeSongMenu} />
  if (view === 'media') return <MediaLinksDialog songId={song.id} mediaLinks={song.mediaLinks} onClose={closeSongMenu} />
  if (view === 'remove') return <RemoveSongDialog songId={song.id} songTitle={song.title} onClose={closeSongMenu} />

  return (
    <SongMenuPanel title={song.title} x={request.x} y={request.y} onClose={closeSongMenu}>
      {!isViewingThisSong && <SongMenuItem icon={ArrowUpRight} label="Abrir" onSelect={() => runAndClose(() => navigate(`/musica/${song.id}`))} />}
      <SongMenuItem icon={ListPlus} label="Adicionar a um repertório" onSelect={() => setView('setlists')} />
      <SongMenuSeparator />
      <SongMenuItem icon={TextCursorInput} label="Renomear" onSelect={startRenaming} />
      <SongMenuItem icon={Headphones} label="Links para ouvir" onSelect={() => setView('media')} />
      <SongMenuItem icon={PenLine} label={describeEditLabel(song, Boolean(existingFork))} onSelect={() => runAndClose(editSong)} />
      {existingFork && <SongMenuItem icon={GitFork} label="Abrir minha versão" onSelect={() => runAndClose(() => navigate(`/musica/${existingFork.id}`))} />}
      {song.forkOfId && <SongMenuItem icon={GitFork} label="Ver original" onSelect={() => runAndClose(() => navigate(`/musica/${song.forkOfId}`))} />}
      {canPublishSong(song.origin) && <SongMenuItem icon={song.isPublic ? GlobeLock : Globe} label={song.isPublic ? 'Tornar privada' : 'Tornar pública'} onSelect={togglePublic} />}
      {song.isPublic && <SongMenuItem icon={Link} label="Copiar link público" onSelect={() => runAndClose(() => copyPublicSongLink(song.id))} />}
      {song.origin === 'import' && sourceUrl && <SongMenuItem icon={ExternalLink} label="Abrir no Cifra Club" onSelect={() => runAndClose(() => window.open(sourceUrl, '_blank', 'noopener'))} />}
      <SongMenuSeparator />
      <SongMenuItem icon={Trash} label="Remover da biblioteca" isDanger onSelect={() => setView('remove')} />
    </SongMenuPanel>
  )
}
