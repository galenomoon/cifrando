import { CHORD_TOKEN_RE } from './chord-token'
import { parseSectionHeader } from './section-header'

const TAB_LINE_RE = /^[EBGDAe]\|.*\|?\s*$/

export type LineType = 'chord' | 'chord-annotation' | 'section' | 'tab' | 'comment' | 'lyric'

function isAllChordTokens(text: string): boolean {
  const trimmed = text.trim()
  return trimmed.length > 0 && trimmed.split(/\s+/).every(token => CHORD_TOKEN_RE.test(token))
}

export function classifyLine(text: string): LineType {
  if (text.trimStart().startsWith('//')) return 'comment'
  const trimmed = text.trim()
  if (parseSectionHeader(trimmed)) return 'section'
  if (TAB_LINE_RE.test(trimmed)) return 'tab'
  if (isAllChordTokens(trimmed)) return 'chord'
  if (trimmed.startsWith('(') && trimmed.endsWith(')') && isAllChordTokens(trimmed.slice(1, -1))) return 'chord-annotation'
  return 'lyric'
}
