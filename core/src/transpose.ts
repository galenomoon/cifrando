import { CHORD_TOKEN_RE } from './chord-token'

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const ROOT_NOTE_RE = /^[A-G][#b]?/

function resolveNoteIndex(note: string): number {
  const sharpIndex = SHARP_NOTES.indexOf(note)
  if (sharpIndex !== -1) return sharpIndex
  return FLAT_NOTES.indexOf(note)
}

export function detectUseFlats(key: string): boolean {
  return key.match(/^[A-G]([#b]?)/)?.[1] === 'b'
}

export function shiftNote(note: string, semitones: number, useFlats: boolean): string {
  const noteIndex = resolveNoteIndex(note)
  if (noteIndex === -1) return note
  const shiftedIndex = ((noteIndex + semitones) % 12 + 12) % 12
  if (useFlats) return FLAT_NOTES[shiftedIndex]
  return SHARP_NOTES[shiftedIndex]
}

function shiftRootChord(chord: string, semitones: number, useFlats: boolean): string {
  return chord.replace(ROOT_NOTE_RE, root => shiftNote(root, semitones, useFlats))
}

function shiftChordToken(token: string, semitones: number, useFlats: boolean): string {
  const slashIndex = token.indexOf('/')
  if (slashIndex === -1) return shiftRootChord(token, semitones, useFlats)
  return (
    shiftRootChord(token.slice(0, slashIndex), semitones, useFlats) +
    '/' +
    shiftRootChord(token.slice(slashIndex + 1), semitones, useFlats)
  )
}

function transposeLinePart(part: string, semitones: number, useFlats: boolean): string {
  if (/^\s+$/.test(part)) return part
  if (!CHORD_TOKEN_RE.test(part)) return part
  return shiftChordToken(part, semitones, useFlats)
}

export function transposeChordLine(line: string, semitones: number, useFlats: boolean): string {
  if (semitones === 0) return line
  return line
    .split(/(\s+)/)
    .map(part => transposeLinePart(part, semitones, useFlats))
    .join('')
}
