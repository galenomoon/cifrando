import { Link, matchPath, useLocation } from 'react-router'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import type { NavigationItem } from '../constants/navigation-items'

type BottomTabProps = {
  item: NavigationItem
}

function isTabActive(item: NavigationItem, pathname: string) {
  if (matchPath({ path: item.path, end: item.path === '/' }, pathname)) return true
  return (item.relatedPaths ?? []).some(relatedPath => pathname.startsWith(relatedPath))
}

export function BottomTab({ item }: BottomTabProps) {
  const { pathname } = useLocation()
  const isActive = isTabActive(item, pathname)
  const { icon: Icon } = item
  return (
    <Link
      to={item.path}
      aria-current={isActive ? 'page' : undefined}
      className={`flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? 'text-text' : 'text-text-faint'}`}
    >
      <Icon size={20} strokeWidth={ICON_STROKE_WIDTH} className={isActive ? 'text-accent' : ''} />
      {item.label}
    </Link>
  )
}
