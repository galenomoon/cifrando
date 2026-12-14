import { classifyLine } from './classify-line'
import type { LineType } from './classify-line'
import { parseSectionHeader } from './section-header'

const HIDDEN_LINE_TYPES: LineType[] = ['chord', 'chord-annotation', 'tab', 'comment']

function formatAudienceLine(line: string) {
  const section = parseSectionHeader(line)
  if (!section) return line.trimEnd()
  return `[${section.name}]`
}

export function extractAudienceLyrics(content: string): string {
  return content
    .split(/\r?\n/)
    .filter(line => !HIDDEN_LINE_TYPES.includes(classifyLine(line)))
    .map(formatAudienceLine)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
