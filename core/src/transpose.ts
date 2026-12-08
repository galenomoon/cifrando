import { CHORD_TOKEN_RE } from './chord-token'

const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const ROOT_NOTE_RE = /^[A-G][#b]?/

export function findNoteIndex(note: string): number {
  const sharpIndex = SHARP_NOTES.indexOf(note)
  if (sharpIndex !== -1) return sharpIndex
  return FLAT_NOTES.indexOf(note)
}

export function detectUseFlats(key: string): boolean {
  return key.match(/^[A-G]([#b]?)/)?.[1] === 'b'
}

export function shiftNote(note: string, semitones: number, useFlats: boolean): string {
  const noteIndex = findNoteIndex(note)
  if (noteIndex === -1) return note
  const shiftedIndex = ((noteIndex + semitones) % 12 + 12) % 12
  if (useFlats) return FLAT_NOTES[shiftedIndex]
  return SHARP_NOTES[shiftedIndex]
}

function shiftRootChord(chord: string, semitones: number, useFlats: boolean): string {
  return chord.replace(ROOT_NOTE_RE, root => shiftNote(root, semitones, useFlats))
}

export function transposeChord(chord: string, semitones: number, useFlats: boolean): string {
  const slashIndex = chord.lastIndexOf('/')
  const hasBass = slashIndex !== -1 && ROOT_NOTE_RE.test(chord.slice(slashIndex + 1))
  if (!hasBass) return shiftRootChord(chord, semitones, useFlats)
  return (
    shiftRootChord(chord.slice(0, slashIndex), semitones, useFlats) +
    '/' +
    shiftRootChord(chord.slice(slashIndex + 1), semitones, useFlats)
  )
}

export function mapChordLine(line: string, mapChord: (chord: string) => string): string {
  let output = ''
  for (const match of line.matchAll(/\S+/g)) {
    const token = match[0]
    const mappedToken = CHORD_TOKEN_RE.test(token) ? mapChord(token) : token
    const minimumColumn = output.length === 0 ? 0 : output.length + 1
    const column = Math.max(match.index, minimumColumn)
    output += ' '.repeat(column - output.length) + mappedToken
  }
  return output
}

export function transposeChordLine(line: string, semitones: number, useFlats: boolean): string {
  if (semitones === 0) return line
  return mapChordLine(line, chord => transposeChord(chord, semitones, useFlats))
}
