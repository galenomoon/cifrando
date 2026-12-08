import { BookOpen, ListMusic, Search } from 'lucide-react'

export const NAVIGATION_ITEMS = [
  { path: '/', label: 'Biblioteca', icon: BookOpen },
  { path: '/repertorios', label: 'Repertórios', icon: ListMusic },
  { path: '/buscar', label: 'Buscar', icon: Search },
] as const

export const ICON_STROKE_WIDTH = 1.75
