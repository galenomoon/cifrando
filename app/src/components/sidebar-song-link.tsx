import type { SongVisibility } from '@cifrando/core'
import { NavLink } from 'react-router'
import { updateSongDraft } from '../database/studio-repository'
import { useIsRenamingInline } from '../hooks/use-inline-rename'
import { useSongMenuTrigger } from '../hooks/use-song-menu-trigger'
import { finishSongRename } from '../utils/finish-song-rename'
import { InlineRenameField } from './inline-rename-field'
import { SongVisibilityIcon } from './song-visibility-icon'

type SidebarSongLinkProps = {
  songId: string
  title: string
  visibility: SongVisibility
  isOwnVersion: boolean
}

const ROW_CLASS_NAME = 'mx-1.5 flex h-[30px] items-center gap-2 rounded-md pr-2.5 pl-3.5 text-[13.5px]'

function composeSidebarSongLinkClassName({ isActive }: { isActive: boolean }) {
  if (isActive) return `${ROW_CLASS_NAME} bg-interactive/20 text-text`
  return `${ROW_CLASS_NAME} text-text-muted hover:bg-surface-hover hover:text-text`
}

export function SidebarSongLink({ songId, title, visibility, isOwnVersion }: SidebarSongLinkProps) {
  const inlineRenameKey = `sidebar-song:${songId}`
  const songMenuTrigger = useSongMenuTrigger(songId, { inlineRename: { key: inlineRenameKey, hasMobileDialog: false } })
  const isRenaming = useIsRenamingInline(inlineRenameKey)
  if (isRenaming) {
    return (
      <div className={`${ROW_CLASS_NAME} pl-2`}>
        <InlineRenameField label={`Renomear ${title}`} currentName={title} className="flex-1" onSave={name => updateSongDraft(songId, { title: name })} onDone={finishSongRename} />
      </div>
    )
  }
  return (
    <NavLink to={`/musica/${songId}`} {...songMenuTrigger} className={composeSidebarSongLinkClassName}>
      <span className="min-w-0 flex-1 truncate">
        {title}
        {isOwnVersion && <span className="text-text-faint"> · minha</span>}
      </span>
      <SongVisibilityIcon visibility={visibility} />
    </NavLink>
  )
}
