import { CHORD_TOKEN_RE } from './chord-token'
import { classifyLine } from './classify-line'
import { simplifyChord } from './simplify-chord'
import { findNoteIndex } from './transpose'

export type ParsedChord = { root: number; isMinor: boolean }

export function parseChord(chord: string): ParsedChord | null {
  const simplified = simplifyChord(chord)
  const isMinor = simplified.endsWith('m')
  const root = findNoteIndex(isMinor ? simplified.slice(0, -1) : simplified)
  if (root === -1) return null
  return { root, isMinor }
}

export function listChordTokens(lines: string[]): string[] {
  return lines
    .filter(line => classifyLine(line) === 'chord')
    .flatMap(line => line.trim().split(/\s+/))
    .filter(token => CHORD_TOKEN_RE.test(token))
}

export function listChordSequence(content: string): ParsedChord[] {
  return listChordTokens(content.split(/\r?\n/)).flatMap(token => parseChord(token) ?? [])
}
