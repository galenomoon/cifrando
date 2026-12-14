import type { SongCollaboratorRole } from '@cifrando/core'

export const SONG_COLLABORATOR_ROLE_OPTIONS: { value: SongCollaboratorRole; label: string }[] = [
  { value: 'viewer', label: 'Pode ver' },
  { value: 'editor', label: 'Pode editar' },
]
