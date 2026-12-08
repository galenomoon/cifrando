import { NAVIGATION_ITEMS } from '../constants/navigation-items'
import { BottomTab } from './bottom-tab'

export function BottomTabs() {
  return (
    <nav aria-label="Abas" className="flex border-t border-border bg-surface-secondary pb-[env(safe-area-inset-bottom)] md:hidden">
      {NAVIGATION_ITEMS.map(item => (
        <BottomTab key={item.path} path={item.path} label={item.label} icon={item.icon} />
      ))}
    </nav>
  )
}
