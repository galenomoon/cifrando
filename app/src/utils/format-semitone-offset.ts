export function formatSemitoneOffset(offset: number): string {
  if (offset > 0) return `+${offset}`
  return String(offset)
}
