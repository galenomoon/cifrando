import { Settings } from 'lucide-react'
import { NAVIGATION_ITEMS } from '../constants/navigation-items'
import { AccountButton } from './account-button'
import { RibbonButton } from './ribbon-button'
import { SidebarToggleButton } from './sidebar-toggle-button'

export function Ribbon() {
  return (
    <nav aria-label="Navegação principal" className="hidden flex-col items-center gap-1 border-r border-border bg-surface-secondary py-2.5 md:flex">
      <SidebarToggleButton />
      {NAVIGATION_ITEMS.map(item => (
        <RibbonButton key={item.path} path={item.path} label={item.label} icon={item.icon} />
      ))}
      <span className="flex-1" />
      <RibbonButton path="/ajustes" label="Ajustes" icon={Settings} />
      <AccountButton className="hover:bg-surface-hover" />
    </nav>
  )
}
