import { BookOpen, History, ListMusic, Search } from 'lucide-react'

export const NAVIGATION_ITEMS = [
  { path: '/', label: 'Biblioteca', icon: BookOpen },
  { path: '/repertorios', label: 'Repertórios', icon: ListMusic },
  { path: '/historico', label: 'Histórico', icon: History },
  { path: '/buscar', label: 'Buscar', icon: Search },
] as const

export const ICON_STROKE_WIDTH = 1.75
