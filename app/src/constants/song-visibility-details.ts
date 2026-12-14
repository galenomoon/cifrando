import type { SongVisibility } from '@cifrando/core'
import { Globe, Link2, Lock } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const SONG_VISIBILITY_DETAILS: Record<SongVisibility, { label: string; description: string; icon: LucideIcon }> = {
  private: { label: 'Privada', description: 'Só você e as pessoas que você convidar', icon: Lock },
  unlisted: { label: 'Não listada', description: 'Quem tiver o link vê, mas não aparece na busca nem no seu perfil', icon: Link2 },
  public: { label: 'Pública', description: 'Qualquer pessoa vê, e aparece na busca e no seu perfil', icon: Globe },
}
