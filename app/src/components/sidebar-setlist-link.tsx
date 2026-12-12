import { canEditSetlist } from '@cifrando/core'
import type { SetlistRole } from '@cifrando/core'
import { ListMusic, Users } from 'lucide-react'
import { useState } from 'react'
import type { MouseEvent } from 'react'
import { NavLink } from 'react-router'
import { updateSetlist } from '../database/setlists-repository'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { InlineRenameField } from './inline-rename-field'
import { SetlistMenu } from './setlist-menu'

type SidebarSetlistLinkProps = {
  setlistId: string
  name: string
  songCount: number
  isShared: boolean
  role: SetlistRole
}

type MenuPosition = { x: number; y: number }

const ROW_CLASS_NAME = 'mx-1.5 flex h-[30px] items-center gap-2 rounded-md pr-2.5 pl-3.5 text-[13.5px]'

function composeSidebarSetlistLinkClassName({ isActive }: { isActive: boolean }) {
  if (isActive) return `${ROW_CLASS_NAME} bg-surface-active text-text`
  return `${ROW_CLASS_NAME} text-text-muted hover:bg-surface-hover hover:text-text`
}

export function SidebarSetlistLink({ setlistId, name, songCount, isShared, role }: SidebarSetlistLinkProps) {
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null)
  const [isRenaming, setIsRenaming] = useState(false)
  const Icon = isShared ? Users : ListMusic
  const icon = <Icon size={15} strokeWidth={ICON_STROKE_WIDTH} className="shrink-0 text-text-faint" />

  function openMenuAtPointer(event: MouseEvent) {
    event.preventDefault()
    setMenuPosition({ x: event.clientX, y: event.clientY })
  }

  function startRenaming() {
    setMenuPosition(null)
    setIsRenaming(true)
  }

  if (isRenaming) {
    return (
      <div className={ROW_CLASS_NAME}>
        {icon}
        <InlineRenameField label={`Renomear ${name}`} currentName={name} className="flex-1" onSave={newName => updateSetlist(setlistId, { name: newName })} onDone={() => setIsRenaming(false)} />
      </div>
    )
  }

  return (
    <>
      <NavLink to={`/repertorios/${setlistId}`} end onContextMenu={openMenuAtPointer} className={composeSidebarSetlistLinkClassName}>
        {icon}
        <span className="min-w-0 flex-1 truncate">{name}</span>
        <span className="font-mono text-[11px] text-text-faint">{songCount}</span>
      </NavLink>
      {menuPosition && (
        <SetlistMenu setlistId={setlistId} setlistName={name} canEdit={canEditSetlist(role)} onRename={startRenaming} x={menuPosition.x} y={menuPosition.y} onClose={() => setMenuPosition(null)} />
      )}
    </>
  )
}
