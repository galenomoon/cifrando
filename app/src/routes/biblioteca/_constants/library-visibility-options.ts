import type { LibraryVisibilityFilter } from '@cifrando/core'

export const LIBRARY_VISIBILITY_OPTIONS: { value: LibraryVisibilityFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'public', label: 'Públicas' },
  { value: 'unlisted', label: 'Não listadas' },
  { value: 'private', label: 'Privadas' },
]

export const VISIBILITY_SEARCH_PARAM = 'visibilidade'

export const EMPTY_FILTER_MESSAGES: Record<Exclude<LibraryVisibilityFilter, 'all'>, { title: string; description: string }> = {
  public: { title: 'Nenhuma música pública', description: 'Publique uma composição sua no Estúdio para ela aparecer aqui e no seu perfil.' },
  unlisted: { title: 'Nenhuma música não listada', description: 'Músicas não listadas abrem para quem tem o link, sem aparecer na busca nem no seu perfil.' },
  private: { title: 'Nenhuma música privada', description: 'Tudo o que está na sua biblioteca está compartilhado.' },
}
