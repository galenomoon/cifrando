import { BookOpen, ListMusic, Search, Settings } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type NavigationItem = {
  path: string
  label: string
  icon: LucideIcon
  relatedPaths?: string[]
}

const LIBRARY_ITEM: NavigationItem = { path: '/', label: 'Biblioteca', icon: BookOpen, relatedPaths: ['/buscar', '/historico'] }
const SETLISTS_ITEM: NavigationItem = { path: '/repertorios', label: 'Repertórios', icon: ListMusic }

export const RIBBON_ITEMS: NavigationItem[] = [LIBRARY_ITEM, SETLISTS_ITEM, { path: '/buscar', label: 'Buscar', icon: Search }]
export const BOTTOM_TAB_ITEMS: NavigationItem[] = [LIBRARY_ITEM, SETLISTS_ITEM, { path: '/ajustes', label: 'Ajustes', icon: Settings }]

export const ICON_STROKE_WIDTH = 1.75
