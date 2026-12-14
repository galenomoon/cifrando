import { listChordSequence } from './chord-sequence'
import type { ParsedChord } from './chord-sequence'
import { transposeKey } from './key'

type ChordDegree = { interval: number; isMinor: boolean; weight: number }

const MAJOR_KEY_DEGREES: ChordDegree[] = [
  { interval: 0, isMinor: false, weight: 1 },
  { interval: 2, isMinor: true, weight: 1 },
  { interval: 4, isMinor: true, weight: 0.8 },
  { interval: 5, isMinor: false, weight: 1 },
  { interval: 7, isMinor: false, weight: 1 },
  { interval: 9, isMinor: true, weight: 1 },
  { interval: 4, isMinor: false, weight: 0.4 },
  { interval: 2, isMinor: false, weight: 0.4 },
]

const MINOR_KEY_DEGREES: ChordDegree[] = [
  { interval: 0, isMinor: true, weight: 1 },
  { interval: 3, isMinor: false, weight: 1 },
  { interval: 5, isMinor: true, weight: 1 },
  { interval: 7, isMinor: true, weight: 0.8 },
  { interval: 7, isMinor: false, weight: 1 },
  { interval: 8, isMinor: false, weight: 1 },
  { interval: 10, isMinor: false, weight: 1 },
]

const TONIC_BONUS = 0.6
const EDGE_TONIC_BONUS = 2
const SECOND_CANDIDATE_RATIO = 0.85
const MINIMUM_FITTING_RATIO = 0.6

type KeyCandidate = { tonic: number; isMinor: boolean; score: number }

function isTonicOf(chord: ParsedChord | undefined, tonic: number, isMinor: boolean) {
  return chord?.root === tonic && chord.isMinor === isMinor
}

function findDegree(chord: ParsedChord, tonic: number, isMinor: boolean) {
  const degrees = isMinor ? MINOR_KEY_DEGREES : MAJOR_KEY_DEGREES
  const interval = (chord.root - tonic + 12) % 12
  return degrees.find(candidate => candidate.interval === interval && candidate.isMinor === chord.isMinor)
}

function scoreKey(chords: ParsedChord[], tonic: number, isMinor: boolean): number {
  const fitScore = chords.reduce((total, chord) => {
    const degree = findDegree(chord, tonic, isMinor)
    const tonicBonus = isTonicOf(chord, tonic, isMinor) ? TONIC_BONUS : 0
    return total + (degree?.weight ?? -0.5) + tonicBonus
  }, 0)
  const edgeBonus = [chords[0], chords.at(-1)].filter(chord => isTonicOf(chord, tonic, isMinor)).length * EDGE_TONIC_BONUS
  return fitScore + edgeBonus
}

function nameKey({ tonic, isMinor }: KeyCandidate) {
  return transposeKey(isMinor ? 'Am' : 'C', isMinor ? tonic - 9 : tonic)
}

export function detectKeyCandidates(content: string): string[] {
  const chords = listChordSequence(content)
  if (chords.length === 0) return []
  const candidates = Array.from({ length: 12 }, (_, tonic) => [
    { tonic, isMinor: false, score: scoreKey(chords, tonic, false) },
    { tonic, isMinor: true, score: scoreKey(chords, tonic, true) },
  ])
    .flat()
    .sort((first, second) => second.score - first.score)
  const [best, runnerUp] = candidates
  const fittingChordCount = chords.filter(chord => findDegree(chord, best.tonic, best.isMinor)).length
  if (fittingChordCount < chords.length * MINIMUM_FITTING_RATIO) return []
  if (runnerUp.score < best.score * SECOND_CANDIDATE_RATIO) return [nameKey(best)]
  return [nameKey(best), nameKey(runnerUp)]
}

export function isAutomaticKey(currentKey: string, content: string): boolean {
  return currentKey === '' || currentKey === detectKeyCandidates(content)[0]
}

export function resolveAutomaticKey(currentKey: string, previousContent: string, nextContent: string): string | null {
  if (!isAutomaticKey(currentKey, previousContent)) return null
  const nextKey = detectKeyCandidates(nextContent)[0] ?? ''
  if (nextKey === currentKey) return null
  return nextKey
}
