import { classifyLine } from './classify-line'
import type { LineType } from './classify-line'

const CHORD_LINE_TYPES: LineType[] = ['chord', 'chord-annotation', 'tab']

export function stripChords(content: string): string {
  return content
    .split(/\r?\n/)
    .filter(line => !CHORD_LINE_TYPES.includes(classifyLine(line)))
    .join('\n')
}
