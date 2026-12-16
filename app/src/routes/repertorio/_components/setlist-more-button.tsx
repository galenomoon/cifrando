import { Copy, Ellipsis, Trash } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DeleteSetlistDialog } from '../../../components/delete-setlist-dialog'
import { SongMenuItem } from '../../../components/song-menu-item'
import { SongMenuPanel } from '../../../components/song-menu-panel'
import { SongMenuSeparator } from '../../../components/song-menu-separator'
import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import { duplicateSetlist } from '../../../database/setlists-repository'
import { showToast } from '../../../stores/toast-store'

type SetlistMoreButtonProps = {
  setlistId: string
  setlistName: string
}

type MenuState = { view: 'closed' } | { view: 'actions'; x: number; y: number } | { view: 'delete' }

const MENU_WIDTH = 240

export function SetlistMoreButton({ setlistId, setlistName }: SetlistMoreButtonProps) {
  const navigate = useNavigate()
  const [menu, setMenu] = useState<MenuState>({ view: 'closed' })
  const closeMenu = () => setMenu({ view: 'closed' })

  async function duplicateAndOpen() {
    closeMenu()
    const copy = await duplicateSetlist(setlistId)
    showToast('Repertório duplicado')
    navigate(`/repertorios/${copy.id}`)
  }

  return (
    <>
      <button
        type="button"
        aria-label="Mais ações do repertório"
        aria-haspopup="menu"
        onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect()
          setMenu({ view: 'actions', x: rect.right - MENU_WIDTH, y: rect.bottom + 4 })
        }}
        className="grid size-[46px] shrink-0 place-items-center rounded-xl bg-surface-hover text-text-muted hover:bg-surface-active hover:text-text"
      >
        <Ellipsis size={18} strokeWidth={ICON_STROKE_WIDTH} />
      </button>
      {menu.view === 'actions' && (
        <SongMenuPanel title={setlistName} x={menu.x} y={menu.y} onClose={closeMenu}>
          <SongMenuItem icon={Copy} label="Duplicar" onSelect={duplicateAndOpen} />
          <SongMenuSeparator />
          <SongMenuItem icon={Trash} label="Apagar repertório" isDanger onSelect={() => setMenu({ view: 'delete' })} />
        </SongMenuPanel>
      )}
      {menu.view === 'delete' && <DeleteSetlistDialog setlistId={setlistId} setlistName={setlistName} onClose={closeMenu} />}
    </>
  )
}
