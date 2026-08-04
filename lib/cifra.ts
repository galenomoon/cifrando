// ─── Detection ───────────────────────────────────────────────────────────────

export const CHORD_TOKEN_RE = /^[A-G][#b]?[Mmagjusdin0-9+º]*(\s*\/[A-G][#b]?[Mmagjusdin0-9+º]*)?$/
const TAB_LINE_RE = /^[EBGDAe]\|.*\|?\s*$/

export type LineType = 'chord' | 'chord-annotation' | 'section' | 'tab' | 'comment' | 'lyric'

function isAllChordTokens(text: string): boolean {
  const trimmed = text.trim()
  return trimmed.length > 0 && trimmed.split(/\s+/).every(t => CHORD_TOKEN_RE.test(t))
}

export function classifyLine(text: string): LineType {
  if (text.trimStart().startsWith('//')) return 'comment'
  const trimmed = text.trim()
  if (trimmed.startsWith('[') && trimmed.endsWith(']') && trimmed.length > 2) return 'section'
  if (TAB_LINE_RE.test(trimmed)) return 'tab'
  if (isAllChordTokens(trimmed)) return 'chord'
  if (trimmed.startsWith('(') && trimmed.endsWith(')') && isAllChordTokens(trimmed.slice(1, -1))) return 'chord-annotation'
  return 'lyric'
}

// ─── Colors ──────────────────────────────────────────────────────────────────

export const THEME_COLORS = {
  dark: {
    chord:   '#2DDBFE',
    tab:     '#7a9ec2',
    comment: '#3a3f52',
  },
  light: {
    chord:   '#1AAFEA',
    tab:     '#3a6ea5',
    comment: '#b0b7c3',
  },
}

// ─── Non-color styles ─────────────────────────────────────────────────────────

export type LineStyle = {
  fontWeight?: string
  fontStyle?: string
  fontSize?: string
}

export function getLineStyle(type: LineType): LineStyle {
  if (type === 'chord')            return { fontWeight: '900' }
  if (type === 'chord-annotation') return {}
  if (type === 'section')          return { fontWeight: '700' }
  if (type === 'tab')              return { fontSize: '0.85em' }
  if (type === 'comment')          return { fontStyle: 'italic', fontSize: '0.85em' }
  return {}
}

// ─── CodeMirror ──────────────────────────────────────────────────────────────

export const CM_LINE_CLASS: Partial<Record<LineType, string>> = {
  chord:   'cm-chord-line',
  section: 'cm-section-line',
  tab:     'cm-tab-line',
  comment: 'cm-comment-line',
}

export const CM_LINE_THEME_RULES = {
  '.cm-chord-line':   { color: THEME_COLORS.dark.chord,   fontWeight: '900' },
  '.cm-section-line': { fontWeight: '700' },
  '.cm-tab-line':     { color: THEME_COLORS.dark.tab,     fontSize: '0.85em' },
  '.cm-comment-line': { color: THEME_COLORS.dark.comment, fontStyle: 'italic' },
}

// ─── Transposition ────────────────────────────────────────────────────────────

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NOTES  = ['C', 'Db', 'D', 'Eb',  'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

function resolveNoteIndex(note: string): number {
  const i = SHARP_NOTES.indexOf(note)
  return i !== -1 ? i : FLAT_NOTES.indexOf(note)
}

export function detectUseFlats(key: string): boolean {
  return key.match(/^[A-G]([#b]?)/)?.[1] === 'b'
}

export function shiftNote(note: string, semitones: number, useFlats: boolean): string {
  const idx = resolveNoteIndex(note)
  if (idx === -1) return note
  const newIdx = ((idx + semitones) % 12 + 12) % 12
  return useFlats ? FLAT_NOTES[newIdx] : SHARP_NOTES[newIdx]
}

function shiftRootChord(chord: string, semitones: number, useFlats: boolean): string {
  const match = chord.match(/^([A-G][#b]?)(.*)$/)
  if (!match) return chord
  return shiftNote(match[1], semitones, useFlats) + match[2]
}

function shiftChordToken(token: string, semitones: number, useFlats: boolean): string {
  const slash = token.indexOf('/')
  if (slash === -1) return shiftRootChord(token, semitones, useFlats)
  return (
    shiftRootChord(token.slice(0, slash), semitones, useFlats) +
    '/' +
    shiftRootChord(token.slice(slash + 1), semitones, useFlats)
  )
}

export function transposeChordLine(line: string, semitones: number, useFlats: boolean): string {
  if (semitones === 0) return line
  return line
    .split(/(\s+)/)
    .map(part =>
      /^\s+$/.test(part) ? part
      : CHORD_TOKEN_RE.test(part) ? shiftChordToken(part, semitones, useFlats)
      : part
    )
    .join('')
}
