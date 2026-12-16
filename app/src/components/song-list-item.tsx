import type { SongVisibility } from '@cifrando/core'
import { Link } from 'react-router'
import { updateSongDraft } from '../database/studio-repository'
import { useIsRenamingInline } from '../hooks/use-inline-rename'
import { useSongMenuTrigger } from '../hooks/use-song-menu-trigger'
import { finishSongRename } from '../utils/finish-song-rename'
import { InlineRenameField } from './inline-rename-field'
import { SongThumb } from './song-thumb'
import { SongVisibilityIcon } from './song-visibility-icon'

type SongListItemProps = {
  songId: string
  title: string
  subtitle: string
  visibility: SongVisibility
}

const ROW_CLASS_NAME = 'flex min-h-[58px] items-center gap-3 border-b border-border px-1.5 py-2 [-webkit-touch-callout:none] select-none'

export function SongListItem({ songId, title, subtitle, visibility }: SongListItemProps) {
  const inlineRenameKey = `list-song:${songId}`
  const songMenuTrigger = useSongMenuTrigger(songId, { inlineRename: { key: inlineRenameKey, hasMobileDialog: true } })
  const isRenaming = useIsRenamingInline(inlineRenameKey)
  const titleClassName = 'block truncate text-[15px] font-medium'
  const details = (
    <>
      <SongThumb title={title} />
      <span className="min-w-0 flex-1">
        {isRenaming && <span className={`${titleClassName} md:hidden`}>{title}</span>}
        {isRenaming && (
          <InlineRenameField label={`Renomear ${title}`} currentName={title} className="hidden w-full text-[15px] md:block" onSave={name => updateSongDraft(songId, { title: name })} onDone={finishSongRename} />
        )}
        {!isRenaming && <span className={titleClassName}>{title}</span>}
        <span className="block truncate text-[12.5px] text-text-faint">{subtitle}</span>
      </span>
      <SongVisibilityIcon visibility={visibility} />
    </>
  )
  if (isRenaming) return <div className={ROW_CLASS_NAME}>{details}</div>
  return (
    <Link to={`/musica/${songId}`} {...songMenuTrigger} className={`${ROW_CLASS_NAME} hover:bg-surface-secondary`}>
      {details}
    </Link>
  )
}
