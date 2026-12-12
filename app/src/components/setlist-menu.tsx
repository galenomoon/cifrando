import { ArrowUpRight, TextCursorInput, Trash } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DeleteSetlistDialog } from './delete-setlist-dialog'
import { SongMenuItem } from './song-menu-item'
import { SongMenuPanel } from './song-menu-panel'
import { SongMenuSeparator } from './song-menu-separator'

type SetlistMenuProps = {
  setlistId: string
  setlistName: string
  canEdit: boolean
  onRename: () => void
  x: number
  y: number
  onClose: () => void
}

type SetlistMenuView = 'actions' | 'delete'

export function SetlistMenu({ setlistId, setlistName, canEdit, onRename, x, y, onClose }: SetlistMenuProps) {
  const navigate = useNavigate()
  const [view, setView] = useState<SetlistMenuView>('actions')

  if (view === 'delete') return <DeleteSetlistDialog setlistId={setlistId} setlistName={setlistName} onClose={onClose} />

  function openSetlist() {
    onClose()
    navigate(`/repertorios/${setlistId}`)
  }

  return (
    <SongMenuPanel title={setlistName} x={x} y={y} onClose={onClose}>
      <SongMenuItem icon={ArrowUpRight} label="Abrir" onSelect={openSetlist} />
      {canEdit && (
        <>
          <SongMenuItem icon={TextCursorInput} label="Renomear" onSelect={onRename} />
          <SongMenuSeparator />
          <SongMenuItem icon={Trash} label="Apagar repertório" isDanger onSelect={() => setView('delete')} />
        </>
      )}
    </SongMenuPanel>
  )
}
