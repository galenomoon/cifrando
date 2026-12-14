import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useSidebarVisibility } from '../hooks/use-sidebar-visibility'
import { toggleSidebarVisibility } from '../stores/sidebar-visibility-store'

export function SidebarToggleButton() {
  const isSidebarVisible = useSidebarVisibility()
  const Icon = isSidebarVisible ? PanelLeftClose : PanelLeftOpen
  const label = isSidebarVisible ? 'Recolher barra lateral' : 'Mostrar barra lateral'
  return (
    <button
      type="button"
      onClick={toggleSidebarVisibility}
      aria-label={label}
      aria-expanded={isSidebarVisible}
      title={`${label} (⌘⇧B)`}
      className="mb-1 grid size-[34px] place-items-center rounded-md text-text-faint transition-colors hover:bg-surface-hover hover:text-text"
    >
      <Icon size={18} strokeWidth={ICON_STROKE_WIDTH} />
    </button>
  )
}
