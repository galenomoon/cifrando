import { NAVIGATION_ITEMS } from '../constants/navigation-items'
import { RibbonButton } from './ribbon-button'

export function Ribbon() {
  return (
    <nav aria-label="Navegação principal" className="hidden flex-col items-center gap-1 border-r border-border bg-surface-secondary py-2.5 md:flex">
      {NAVIGATION_ITEMS.map(item => (
        <RibbonButton key={item.path} path={item.path} label={item.label} icon={item.icon} />
      ))}
    </nav>
  )
}
