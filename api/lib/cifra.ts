import type { LineType } from '@cifrando/core'

export { CHORD_TOKEN_RE, classifyLine, detectUseFlats, shiftNote, transposeChordLine } from '@cifrando/core'
export type { LineType } from '@cifrando/core'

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
