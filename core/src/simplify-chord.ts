import { CHORD_TOKEN_RE } from './chord-token'

const ROOT_AND_QUALITY_RE = /^([A-G][#b]?)([^/]*)/

export function simplifyChord(chord: string): string {
  if (!CHORD_TOKEN_RE.test(chord)) return chord
  const [, root, quality] = chord.match(ROOT_AND_QUALITY_RE)!
  if (/^m(?!aj)/.test(quality)) return `${root}m`
  return root
}
