import type { ChordModel } from './chord-model'
import { predictNextChords } from './chord-model'
import { listChordTokens } from './chord-sequence'
import { classifyLine } from './classify-line'
import { detectKeyCandidates } from './detect-key'
import { parseSectionHeader } from './section-header'

export type SheetContinuationRequest = {
  content: string
  cursorOffset: number
  key: string
  model: ChordModel
}

const DEFAULT_CHORD_GAP = '  '
const DEFAULT_CHORDS_PER_LINE = 4

type CursorPosition = { lines: string[]; lineIndex: number; textBefore: string; textAfter: string }

function locateCursor(content: string, cursorOffset: number): CursorPosition {
  const lines = content.split('\n')
  const lineIndex = content.slice(0, cursorOffset).split('\n').length - 1
  const lineStart = content.lastIndexOf('\n', cursorOffset - 1) + 1
  const line = lines[lineIndex]
  return { lines, lineIndex, textBefore: line.slice(0, cursorOffset - lineStart), textAfter: line.slice(cursorOffset - lineStart) }
}

function findPreviousChordLine(lines: string[], beforeIndex: number) {
  return lines
    .slice(0, beforeIndex)
    .reverse()
    .find(line => classifyLine(line) === 'chord')
}

function readChordGap(chordLine: string | undefined) {
  return chordLine?.trim().match(/\S(\s+)\S/)?.[1] ?? DEFAULT_CHORD_GAP
}

function predictChordLine(request: SheetContinuationRequest, position: CursorPosition, chordsSoFar: string[]) {
  const key = request.key || (detectKeyCandidates(request.content)[0] ?? '')
  const previousChordLine = findPreviousChordLine(position.lines, position.lineIndex)
  const targetCount = previousChordLine ? listChordTokens([previousChordLine]).length : DEFAULT_CHORDS_PER_LINE
  const previousChords = [...listChordTokens(position.lines.slice(0, position.lineIndex)), ...chordsSoFar]
  const chords = predictNextChords(request.model, key, previousChords, targetCount - chordsSoFar.length)
  if (chords.length === 0) return null
  const gap = readChordGap(previousChordLine)
  const lead = chordsSoFar.length === 0 || /\s$/.test(position.textBefore) ? '' : gap
  return lead + chords.join(gap)
}

function findSectionStart(lines: string[], beforeIndex: number) {
  for (let index = beforeIndex - 1; index >= 0; index -= 1) {
    if (parseSectionHeader(lines[index])) return index
  }
  return -1
}

function listSectionBody(lines: string[], headerIndex: number, endIndex: number) {
  return lines.slice(headerIndex + 1, endIndex).filter(line => line.trim() !== '' && !parseSectionHeader(line))
}

function findEarlierSectionBody(lines: string[], headerIndex: number) {
  const name = parseSectionHeader(lines[headerIndex])?.name
  const earlierHeaderIndex = lines.slice(0, headerIndex).findIndex(line => parseSectionHeader(line)?.name === name)
  if (earlierHeaderIndex === -1) return null
  const nextHeaderOffset = lines.slice(earlierHeaderIndex + 1).findIndex(line => parseSectionHeader(line) !== null)
  return listSectionBody(lines, earlierHeaderIndex, earlierHeaderIndex + 1 + nextHeaderOffset)
}

function suggestNextLine(request: SheetContinuationRequest, position: CursorPosition) {
  const { lines, lineIndex } = position
  const headerIndex = findSectionStart(lines, lineIndex)
  const bodySoFar = headerIndex === -1 ? lines.slice(0, lineIndex).filter(line => line.trim() !== '') : listSectionBody(lines, headerIndex, lineIndex)
  const earlierBody = headerIndex === -1 ? null : findEarlierSectionBody(lines, headerIndex)
  if (earlierBody) return earlierBody[bodySoFar.length] ?? null
  const previousLine = bodySoFar.at(-1)
  const chordLinesInSection = bodySoFar.filter(line => classifyLine(line) === 'chord')
  if (previousLine !== undefined && classifyLine(previousLine) === 'lyric' && chordLinesInSection.length > 0) {
    return chordLinesInSection.at(-2) ?? chordLinesInSection[0]
  }
  if (headerIndex !== -1 && bodySoFar.length === 0) return predictChordLine(request, position, [])
  return null
}

export function suggestSheetContinuation(request: SheetContinuationRequest): string | null {
  const position = locateCursor(request.content, request.cursorOffset)
  if (position.textAfter.trim() !== '') return null
  const typed = position.textBefore.trim()
  if (typed === '') return suggestNextLine(request, position)
  if (classifyLine(typed) !== 'chord') return null
  return predictChordLine(request, position, listChordTokens([typed]))
}
