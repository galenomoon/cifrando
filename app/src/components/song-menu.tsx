import { canManageSongSharing } from '@cifrando/core'
import { ArrowUpRight, CircleMinus, ExternalLink, GitFork, Headphones, Link, ListPlus, PenLine, Share2, StickyNote, TextCursorInput, Trash } from 'lucide-react'
import { useState } from 'react'
import { useMatch, useNavigate } from 'react-router'
import type { LibrarySong } from '../database/library-song'
import { removeSetlistItem, updateSetlistItem } from '../database/setlists-repository'
import { updateSongDraft } from '../database/studio-repository'
import { useEditSong } from '../hooks/use-edit-song'
import { SAVED_SONG_ROUTE } from '../hooks/use-open-song'
import { startInlineRename } from '../stores/inline-rename-store'
import { closeSongMenu } from '../stores/song-menu-store'
import type { SongMenuRequest } from '../stores/song-menu-store'
import { copySongLink } from '../utils/copy-song-link'
import { finishSongRename } from '../utils/finish-song-rename'
import { AddToSetlistDialog } from './add-to-setlist-dialog'
import { MediaLinksDialog } from './media-links-dialog'
import { RemoveSongDialog } from './remove-song-dialog'
import { SongSharingDialog } from './song-sharing/song-sharing-dialog'
import { ReadingMenuItems } from './song-viewer/reading-menu-items'
import { SongNotesSheet } from './song-viewer/song-notes-sheet'
import { SongMenuItem } from './song-menu-item'
import { SongMenuPanel } from './song-menu-panel'
import { SongMenuSeparator } from './song-menu-separator'
import { TextFieldDialog } from './text-field-dialog'

type SongMenuProps = {
  song: LibrarySong
  request: SongMenuRequest
}

type SongMenuView = 'actions' | 'setlists' | 'remove' | 'rename' | 'media' | 'sharing' | 'note' | 'songNotes'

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
  const { setlistItem, reading } = request

  function runAndClose(action: () => void) {
    closeSongMenu()
    action()
  }

  function startRenaming() {
    setView('rename')
    if (request.inlineRename) startInlineRename(request.inlineRename.key)
  }

  if (view === 'rename') {
    if (request.inlineRename && !request.inlineRename.hasMobileDialog) return null
    return (
      <div className={request.inlineRename ? 'md:hidden' : undefined}>
        <TextFieldDialog title="Renomear música" fieldLabel="Nome da música" initialValue={song.title} onSave={title => updateSongDraft(song.id, { title })} onClose={finishSongRename} />
      </div>
    )
  }
  if (view === 'songNotes' && reading?.notesSongId) return <SongNotesSheet songId={reading.notesSongId} songTitle={song.title} onClose={closeSongMenu} />
  if (view === 'note' && setlistItem) {
    return (
      <TextFieldDialog
        title="Nota desta música no show"
        fieldLabel="Nota desta música no show"
        initialValue={setlistItem.note}
        placeholder="ex.: começa só voz"
        isEmptyAllowed
        onSave={note => updateSetlistItem(setlistItem.itemId, { note })}
        onClose={closeSongMenu}
      />
    )
  }
  if (view === 'setlists') return <AddToSetlistDialog songId={song.id} songTitle={song.title} onClose={closeSongMenu} />
  if (view === 'sharing') return <SongSharingDialog song={song} onClose={closeSongMenu} />
  if (view === 'media') return <MediaLinksDialog songId={song.id} mediaLinks={song.mediaLinks} onClose={closeSongMenu} />
  if (view === 'remove') return <RemoveSongDialog songId={song.id} songTitle={song.title} onClose={closeSongMenu} />

  return (
    <SongMenuPanel title={song.title} x={request.x} y={request.y} onClose={closeSongMenu}>
      {reading && (
        <>
          <ReadingMenuItems reading={reading} onOpenNotes={() => setView('songNotes')} />
          <SongMenuSeparator />
        </>
      )}
      {!isViewingThisSong && !reading && <SongMenuItem icon={ArrowUpRight} label="Abrir" onSelect={() => runAndClose(() => navigate(`/musica/${song.id}`))} />}
      {setlistItem && <SongMenuItem icon={StickyNote} label={setlistItem.note ? 'Editar nota do show' : 'Adicionar nota do show'} onSelect={() => setView('note')} />}
      <SongMenuItem icon={ListPlus} label="Adicionar a um repertório" onSelect={() => setView('setlists')} />
      <SongMenuSeparator />
      <SongMenuItem icon={TextCursorInput} label="Renomear" onSelect={startRenaming} />
      <SongMenuItem icon={Headphones} label="Links para ouvir" onSelect={() => setView('media')} />
      <SongMenuItem icon={PenLine} label={describeEditLabel(song, Boolean(existingFork))} onSelect={() => runAndClose(editSong)} />
      {existingFork && <SongMenuItem icon={GitFork} label="Abrir minha versão" onSelect={() => runAndClose(() => navigate(`/musica/${existingFork.id}`))} />}
      {song.forkOfId && <SongMenuItem icon={GitFork} label="Ver original" onSelect={() => runAndClose(() => navigate(`/musica/${song.forkOfId}`))} />}
      {canManageSongSharing(song) && <SongMenuItem icon={Share2} label="Compartilhar" onSelect={() => setView('sharing')} />}
      {song.visibility !== 'private' && <SongMenuItem icon={Link} label="Copiar link" onSelect={() => runAndClose(() => copySongLink(song.id))} />}
      {song.origin === 'import' && sourceUrl && <SongMenuItem icon={ExternalLink} label="Abrir no Cifra Club" onSelect={() => runAndClose(() => window.open(sourceUrl, '_blank', 'noopener'))} />}
      <SongMenuSeparator />
      {setlistItem && <SongMenuItem icon={CircleMinus} label="Tirar do repertório" isDanger onSelect={() => runAndClose(() => removeSetlistItem(setlistItem.itemId))} />}
      {!setlistItem && <SongMenuItem icon={Trash} label="Remover da biblioteca" isDanger onSelect={() => setView('remove')} />}
    </SongMenuPanel>
  )
}
