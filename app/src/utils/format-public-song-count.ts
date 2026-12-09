export function formatPublicSongCount(count: number) {
  if (count === 0) return 'nenhuma cifra pública'
  if (count === 1) return '1 cifra pública'
  return `${count} cifras públicas`
}
