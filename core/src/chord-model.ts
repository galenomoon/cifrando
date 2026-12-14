import { listChordSequence, parseChord } from './chord-sequence'
import type { ParsedChord } from './chord-sequence'
import { detectKeyCandidates } from './detect-key'
import { shouldUseFlatsForKey } from './key'
import { shiftNote } from './transpose'

export type ChordModel = Record<string, Record<string, number>>

const MAJOR_KEY_FALLBACK: Record<string, string> = { '0': '7', '7': '9m', '9m': '5', '5': '0' }
const MINOR_KEY_FALLBACK: Record<string, string> = { '0m': '8', '8': '3', '3': '10', '10': '0m' }

function readDegree(chord: ParsedChord, tonic: ParsedChord) {
  return `${(chord.root - tonic.root + 12) % 12}${chord.isMinor ? 'm' : ''}`
}

function countTransition(model: ChordModel, context: string, nextDegree: string) {
  model[context] = model[context] ?? {}
  model[context][nextDegree] = (model[context][nextDegree] ?? 0) + 1
}

export function buildChordModel(sheets: string[]): ChordModel {
  const model: ChordModel = {}
  for (const sheet of sheets) {
    const tonic = parseChord(detectKeyCandidates(sheet)[0] ?? '')
    if (!tonic) continue
    const degrees = listChordSequence(sheet).map(chord => readDegree(chord, tonic))
    degrees.slice(1).forEach((degree, index) => {
      countTransition(model, degrees[index], degree)
      if (index > 0) countTransition(model, `${degrees[index - 1]}>${degrees[index]}`, degree)
    })
  }
  return model
}

function pickMostFrequent(counts: Record<string, number> | undefined) {
  if (!counts) return undefined
  return Object.entries(counts).sort(([, first], [, second]) => second - first)[0][0]
}

function predictNextDegree(model: ChordModel, degrees: string[], tonic: ParsedChord) {
  const last = degrees.at(-1)
  const beforeLast = degrees.at(-2)
  const fallback = tonic.isMinor ? MINOR_KEY_FALLBACK : MAJOR_KEY_FALLBACK
  const tonicDegree = tonic.isMinor ? '0m' : '0'
  if (last === undefined) return tonicDegree
  return pickMostFrequent(model[`${beforeLast}>${last}`]) ?? pickMostFrequent(model[last]) ?? fallback[last] ?? tonicDegree
}

function spellDegree(degree: string, key: string, tonic: ParsedChord, knownSpellings: Map<string, string>) {
  const isMinor = degree.endsWith('m')
  const interval = Number(isMinor ? degree.slice(0, -1) : degree)
  const tonicName = key.replace(/m$/, '')
  const simplified = `${shiftNote(tonicName, interval, shouldUseFlatsForKey(key))}${isMinor ? 'm' : ''}`
  return knownSpellings.get(`${(tonic.root + interval) % 12}${isMinor ? 'm' : ''}`) ?? simplified
}

export function predictNextChords(model: ChordModel, key: string, previousChords: string[], count: number): string[] {
  const tonic = parseChord(key)
  if (!tonic || count <= 0) return []
  const knownSpellings = new Map<string, string>()
  const degrees: string[] = []
  for (const chord of previousChords) {
    const parsed = parseChord(chord)
    if (!parsed) continue
    knownSpellings.set(`${parsed.root}${parsed.isMinor ? 'm' : ''}`, knownSpellings.get(`${parsed.root}${parsed.isMinor ? 'm' : ''}`) ?? chord)
    degrees.push(readDegree(parsed, tonic))
  }
  return Array.from({ length: count }, () => {
    const nextDegree = predictNextDegree(model, degrees, tonic)
    degrees.push(nextDegree)
    return spellDegree(nextDegree, key, tonic, knownSpellings)
  })
}
