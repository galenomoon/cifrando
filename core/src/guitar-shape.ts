import { findNoteIndex } from './transpose'

export type GuitarShape = {
  frets: number[]
  baseFret: number
  isApproximate: boolean
}

const OPEN_SHAPES: Record<string, number[]> = {
  C: [-1, 3, 2, 0, 1, 0],
  C7: [-1, 3, 2, 3, 1, 0],
  Cmaj7: [-1, 3, 2, 0, 0, 0],
  D: [-1, -1, 0, 2, 3, 2],
  D7: [-1, -1, 0, 2, 1, 2],
  Dm: [-1, -1, 0, 2, 3, 1],
  Dm7: [-1, -1, 0, 2, 1, 1],
  Dsus4: [-1, -1, 0, 2, 3, 3],
  E: [0, 2, 2, 1, 0, 0],
  E7: [0, 2, 0, 1, 0, 0],
  Em: [0, 2, 2, 0, 0, 0],
  Em7: [0, 2, 0, 0, 0, 0],
  Esus4: [0, 2, 2, 2, 0, 0],
  F: [1, 3, 3, 2, 1, 1],
  Fmaj7: [-1, -1, 3, 2, 1, 0],
  G: [3, 2, 0, 0, 0, 3],
  G7: [3, 2, 0, 0, 0, 1],
  A: [-1, 0, 2, 2, 2, 0],
  A7: [-1, 0, 2, 0, 2, 0],
  A7sus4: [-1, 0, 2, 0, 3, 0],
  Am: [-1, 0, 2, 2, 1, 0],
  Am7: [-1, 0, 2, 0, 1, 0],
  Asus4: [-1, 0, 2, 2, 3, 0],
  B7: [-1, 2, 1, 2, 0, 2],
}

const E_SHAPES: Record<string, number[]> = {
  '': [0, 2, 2, 1, 0, 0],
  m: [0, 2, 2, 0, 0, 0],
  '7': [0, 2, 0, 1, 0, 0],
  m7: [0, 2, 0, 0, 0, 0],
  maj7: [0, 2, 1, 1, 0, 0],
  '5': [0, 2, 2, -1, -1, -1],
  sus4: [0, 2, 2, 2, 0, 0],
}

const A_SHAPES: Record<string, number[]> = {
  '': [-1, 0, 2, 2, 2, 0],
  m: [-1, 0, 2, 2, 1, 0],
  '7': [-1, 0, 2, 0, 2, 0],
  m7: [-1, 0, 2, 0, 1, 0],
  maj7: [-1, 0, 2, 1, 2, 0],
  '5': [-1, 0, 2, 2, -1, -1],
  sus4: [-1, 0, 2, 2, 3, 0],
}

const QUALITY_ALIASES: Record<string, string> = {
  '7M': 'maj7',
  M7: 'maj7',
}

const MOVABLE_CHORD_RE = /^([A-G][#b]?)(m|7|m7|maj7|5|sus4)?$/
const E_STRING_NOTE_INDEX = 4
const A_STRING_NOTE_INDEX = 9
const HIGHEST_FRET_IN_FIRST_POSITION = 4

function computeFretDistance(rootIndex: number, stringNoteIndex: number): number {
  return (rootIndex - stringNoteIndex + 12) % 12
}

function computeBaseFret(frets: number[]): number {
  const pressedFrets = frets.filter(fret => fret > 0)
  if (Math.max(...pressedFrets) <= HIGHEST_FRET_IN_FIRST_POSITION) return 1
  return Math.min(...pressedFrets)
}

function buildShape(frets: number[]): GuitarShape {
  return { frets, baseFret: computeBaseFret(frets), isApproximate: false }
}

function shiftShape(shape: number[], fretOffset: number): number[] {
  return shape.map(fret => (fret < 0 ? fret : fret + fretOffset))
}

function findMovableShape(chord: string): GuitarShape | null {
  const match = chord.match(MOVABLE_CHORD_RE)
  if (!match) return null
  const [, root, quality = ''] = match
  const rootIndex = findNoteIndex(root)
  const eStringOffset = computeFretDistance(rootIndex, E_STRING_NOTE_INDEX)
  const aStringOffset = computeFretDistance(rootIndex, A_STRING_NOTE_INDEX)
  if (eStringOffset <= aStringOffset) return buildShape(shiftShape(E_SHAPES[quality], eStringOffset))
  return buildShape(shiftShape(A_SHAPES[quality], aStringOffset))
}

function canonicalizeChord(chord: string): string {
  const [, root, quality] = chord.match(/^([A-G][#b]?)(.*)$/) ?? ['', '', chord]
  return root + (QUALITY_ALIASES[quality] ?? quality)
}

const EXTENSION_RE = /\([^)]*\)$|(?<=7)(9|11|13)$/

function findExactShape(chord: string): GuitarShape | null {
  const openShape = OPEN_SHAPES[chord]
  if (openShape) return buildShape(openShape)
  return findMovableShape(chord)
}

export function findGuitarShape(chord: string): GuitarShape | null {
  const canonicalChord = canonicalizeChord(chord.split('/')[0])
  const exactShape = findExactShape(canonicalChord)
  if (exactShape) return exactShape
  const chordWithoutExtension = canonicalizeChord(canonicalChord.replace(EXTENSION_RE, ''))
  if (chordWithoutExtension === canonicalChord) return null
  const approximateShape = findExactShape(chordWithoutExtension)
  if (!approximateShape) return null
  return { ...approximateShape, isApproximate: true }
}
