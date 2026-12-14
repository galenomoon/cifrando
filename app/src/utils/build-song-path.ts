export const EDIT_MODE_SEARCH_PARAM = 'editar'

export function buildSongPath(songId: string) {
  return `/musica/${songId}`
}

export function buildSongEditPath(songId: string) {
  return `${buildSongPath(songId)}?${EDIT_MODE_SEARCH_PARAM}`
}
