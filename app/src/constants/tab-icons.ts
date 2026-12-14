import { Feather, FileText, Globe, ListMusic, Music2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const TAB_ICONS_BY_PATH: { pattern: RegExp; icon: LucideIcon }[] = [
  { pattern: /\/musica\//, icon: Music2 },
  { pattern: /^\/estudio\//, icon: Feather },
  { pattern: /^\/cifra-club\//, icon: Globe },
  { pattern: /^\/repertorios\//, icon: ListMusic },
]

export const FALLBACK_TAB_ICON = FileText
