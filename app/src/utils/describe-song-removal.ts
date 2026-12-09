export function describeSongRemoval(setlistCount: number) {
  if (setlistCount === 0) return 'Remover da biblioteca?'
  if (setlistCount === 1) return 'Remover da biblioteca? Ela também sai de 1 repertório.'
  return `Remover da biblioteca? Ela também sai de ${setlistCount} repertórios.`
}
