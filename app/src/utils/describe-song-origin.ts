import type { SongOrigin } from '@cifrando/core'

const ORIGIN_LABELS: Record<SongOrigin, string> = {
  import: 'Cifra Club',
  own: 'Composição',
  fork: 'Minha versão',
}

export function describeSongOrigin(origin: SongOrigin) {
  return ORIGIN_LABELS[origin]
}

export function describeSongOriginDetail(origin: SongOrigin) {
  if (origin === 'import') return 'Cifra Club · leitura'
  return ORIGIN_LABELS[origin]
}
