import { classifyLine } from './classify-line'
import type { LineType } from './classify-line'
import { parseSectionHeader } from './section-header'
import type { SectionHeader } from './section-header'
import { simplifyChord } from './simplify-chord'
import { mapChordLine, transposeChord } from './transpose'

export type RenderLineOptions = {
  semitones: number
  useFlats: boolean
  simplify: boolean
}

export type RenderedLine = {
  type: LineType
  text: string
  bar?: number
}

export function renderChord(chord: string, options: RenderLineOptions): string {
  const transposedChord = transposeChord(chord, options.semitones, options.useFlats)
  if (!options.simplify) return transposedChord
  return simplifyChord(transposedChord)
}

function renderChordAnnotation(line: string, options: RenderLineOptions): string {
  const openIndex = line.indexOf('(')
  const closeIndex = line.lastIndexOf(')')
  const innerChords = mapChordLine(line.slice(openIndex + 1, closeIndex), chord => renderChord(chord, options))
  return line.slice(0, openIndex + 1) + innerChords + line.slice(closeIndex)
}

export function renderSheetLine(line: string, options: RenderLineOptions): RenderedLine {
  const type = classifyLine(line)
  if (type === 'chord') return { type, text: mapChordLine(line, chord => renderChord(chord, options)) }
  if (type === 'chord-annotation') return { type, text: renderChordAnnotation(line, options) }
  if (type === 'section') return renderSectionLine(line)
  return { type, text: line }
}

function renderSectionLine(line: string): RenderedLine {
  const { name, bar } = parseSectionHeader(line) as SectionHeader
  if (bar === null) return { type: 'section', text: name }
  return { type: 'section', text: name, bar }
}
