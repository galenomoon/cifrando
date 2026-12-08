import { CHORD_TOKEN_RE } from './chord-token'

const INVISIBLE_CHARACTERS_RE = /[​‌‍﻿]/g
const SECTION_WITH_CHORDS_RE = /^(\s*\[[^\]]+\]\s+)(\S.*)$/

function isChordSequence(text: string): boolean {
  return text.trim().split(/\s+/).every(token => CHORD_TOKEN_RE.test(token))
}

function splitSectionFromChords(line: string): string[] {
  const match = line.match(SECTION_WITH_CHORDS_RE)
  if (!match) return [line]
  const [, sectionWithGap, chords] = match
  if (!isChordSequence(chords)) return [line]
  return [sectionWithGap.trimEnd(), ' '.repeat(sectionWithGap.length) + chords]
}

export function normalizeSheetContent(content: string): string {
  return content
    .replace(INVISIBLE_CHARACTERS_RE, '')
    .split(/\r?\n/)
    .map(line => line.trimEnd())
    .flatMap(splitSectionFromChords)
    .join('\n')
}
