import type { SongCollaboratorRole } from '@cifrando/core'
import { Link2 } from 'lucide-react'
import { useState } from 'react'
import { ICON_STROKE_WIDTH } from '../../constants/navigation-items'
import { SONG_COLLABORATOR_ROLE_OPTIONS } from '../../constants/song-collaborator-roles'
import { useSongViewers } from '../../hooks/use-song-viewers'
import { useUserSuggestions } from '../../hooks/use-user-suggestions'
import { addSongViewer, changeSongViewerRole, createSongInviteLink, removeSongViewer, revokeSongInviteLinks } from '../../services/song-sharing-api'
import { runSharingAction } from '../../utils/run-sharing-action'
import { writeToClipboard } from '../../utils/write-to-clipboard'
import { MemberAvatar } from '../member-avatar'
import { SegmentedControl } from '../segmented-control'
import { SongViewerRow } from './song-viewer-row'

type SongPeopleSectionProps = {
  songId: string
}

async function copySongInviteLink(songId: string) {
  await writeToClipboard(await createSongInviteLink(songId))
}

export function SongPeopleSection({ songId }: SongPeopleSectionProps) {
  const [query, setQuery] = useState('')
  const [inviteRole, setInviteRole] = useState<SongCollaboratorRole>('viewer')
  const { state, reloadViewers } = useSongViewers(songId)
  const viewers = state.status === 'ready' ? state.viewers : []
  const suggestions = useUserSuggestions(query).filter(user => !viewers.some(viewer => viewer.userId === user.userId))

  async function inviteUser(username: string) {
    const wasAdded = await runSharingAction(() => addSongViewer(songId, username, inviteRole), `@${username} já pode ${inviteRole === 'editor' ? 'editar' : 'ver'}`)
    if (!wasAdded) return
    setQuery('')
    reloadViewers()
  }

  async function changeRole(userId: string, artistName: string, role: SongCollaboratorRole) {
    if (await runSharingAction(() => changeSongViewerRole(songId, userId, role), `${artistName} agora pode ${role === 'editor' ? 'editar' : 'só ver'}`)) reloadViewers()
  }

  async function removeViewer(userId: string, artistName: string) {
    if (await runSharingAction(() => removeSongViewer(songId, userId), `${artistName} não vê mais`)) reloadViewers()
  }

  if (state.status === 'failed') return <p className="mt-4 text-[13px] text-text-muted">{state.message}</p>
  return (
    <section aria-label="Pessoas com acesso" className="mt-5 border-t border-border pt-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="convite-musica-usuario" className="text-[12px] font-medium text-text-faint">
          Convidar por @usuário
        </label>
        <SegmentedControl label="O que quem você convidar pode fazer" options={SONG_COLLABORATOR_ROLE_OPTIONS} value={inviteRole} onChange={setInviteRole} />
      </div>
      <input
        id="convite-musica-usuario"
        value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder="@usuario"
        autoComplete="off"
        className="h-11 w-full rounded-lg border border-border bg-surface-secondary px-3 text-[15px] outline-none focus:border-accent"
      />
      {suggestions.length > 0 && (
        <ul className="mt-1.5 flex flex-col">
          {suggestions.map(user => (
            <li key={user.userId}>
              <button type="button" onClick={() => inviteUser(user.username)} className="flex min-h-12 w-full items-center gap-3 rounded-lg px-1.5 text-left hover:bg-surface-secondary">
                <MemberAvatar name={user.artistName} avatarUrl={user.avatarUrl} size="large" />
                <span className="min-w-0 flex-1 truncate text-[14px]">
                  {user.artistName} <span className="text-text-faint">@{user.username}</span>
                </span>
                <span className="text-[12.5px] text-accent">convidar</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {viewers.length > 0 && (
        <ul aria-label="Quem pode ver" className="mt-3 flex flex-col">
          {viewers.map(viewer => (
            <SongViewerRow
              key={viewer.userId}
              viewer={viewer}
              onRoleChange={role => changeRole(viewer.userId, viewer.artistName, role)}
              onRemove={() => removeViewer(viewer.userId, viewer.artistName)}
            />
          ))}
        </ul>
      )}
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => runSharingAction(() => copySongInviteLink(songId), 'Link de convite copiado · quem abrir cria a conta e já vê')}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-surface-hover text-[14px] font-medium hover:bg-surface-active"
        >
          <Link2 size={16} strokeWidth={ICON_STROKE_WIDTH} />
          Copiar link de convite
        </button>
        <button type="button" onClick={() => runSharingAction(() => revokeSongInviteLinks(songId), 'Links de convite desativados')} className="h-11 rounded-lg px-3 text-[13px] text-text-muted hover:bg-surface-hover">
          Desativar links
        </button>
      </div>
    </section>
  )
}
