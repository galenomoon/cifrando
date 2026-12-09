import { useState } from 'react'
import { MemberAvatar } from '../../../components/member-avatar'
import { useUserSuggestions } from '../../../hooks/use-user-suggestions'
import { addMemberByUsername } from '../../../services/setlist-sharing-api'
import type { MemberRole } from '../../../services/setlist-sharing-api'
import { runSharingAction } from '../../../utils/run-sharing-action'
import { RolePicker } from './role-picker'

type InviteByUsernameSectionProps = {
  setlistId: string
  memberIds: string[]
}

export function InviteByUsernameSection({ setlistId, memberIds }: InviteByUsernameSectionProps) {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<MemberRole>('editor')
  const suggestions = useUserSuggestions(query).filter(user => !memberIds.includes(user.userId))

  async function inviteUser(username: string) {
    const wasAdded = await runSharingAction(() => addMemberByUsername(setlistId, username, role), `@${username} entrou no repertório`)
    if (wasAdded) setQuery('')
  }

  return (
    <section className="mb-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="convite-usuario" className="text-[12px] font-medium text-text-faint">
          Convidar por @usuário
        </label>
        <RolePicker label="Nível de quem você convidar" role={role} onChange={setRole} />
      </div>
      <input
        id="convite-usuario"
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
    </section>
  )
}
