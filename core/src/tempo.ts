export const NO_TEMPO = 0
export const STARTING_TEMPO = 100
export const TEMPO_RANGE = { min: 30, max: 300 }
export const TAP_RESET_GAP_MILLISECONDS = 2000
export const TAP_SAMPLE_SIZE = 8
export const BEATS_PER_BAR_OPTIONS = [2, 3, 4] as const
export const DEFAULT_BEATS_PER_BAR: BeatsPerBar = 4

export type BeatsPerBar = (typeof BEATS_PER_BAR_OPTIONS)[number]

export function formatTimeSignature(beatsPerBar: BeatsPerBar): string {
  return `${beatsPerBar}/4`
}

export function clampTempo(beatsPerMinute: number): number {
  return Math.min(TEMPO_RANGE.max, Math.max(TEMPO_RANGE.min, Math.round(beatsPerMinute)))
}

export function stepTempo(currentTempo: number, step: number): number {
  if (currentTempo === NO_TEMPO) return STARTING_TEMPO
  return clampTempo(currentTempo + step)
}

export function registerTap(previousTaps: number[], tappedAt: number): number[] {
  const lastTap = previousTaps[previousTaps.length - 1]
  if (lastTap === undefined || tappedAt - lastTap > TAP_RESET_GAP_MILLISECONDS) return [tappedAt]
  return [...previousTaps, tappedAt].slice(-TAP_SAMPLE_SIZE)
}

export function computeTapTempo(taps: number[]): number | null {
  if (taps.length < 2) return null
  const averageIntervalMilliseconds = (taps[taps.length - 1] - taps[0]) / (taps.length - 1)
  return clampTempo(60000 / averageIntervalMilliseconds)
}

export function computeSecondsPerBeat(beatsPerMinute: number): number {
  return 60 / beatsPerMinute
}

export function isAccentedBeat(beatIndex: number, beatsPerBar: number): boolean {
  return beatIndex % beatsPerBar === 0
}

export type MetronomeMode = 'countIn' | 'continuous'

export function shouldScheduleBeat(mode: MetronomeMode, beatIndex: number, beatsPerBar: number): boolean {
  if (mode === 'continuous') return true
  return beatIndex < beatsPerBar
}

export function isLastCountInBeat(mode: MetronomeMode, beatIndex: number, beatsPerBar: number): boolean {
  return mode === 'countIn' && beatIndex === beatsPerBar - 1
}
