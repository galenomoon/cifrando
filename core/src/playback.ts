import { shouldUseFlatsForKey, transposeKey } from './key'

export type Playback = {
  playingKey: string
  shapeKey: string
  shapeSemitones: number
  useFlats: boolean
}

export function describePlayback(originalKey: string, transposeOffset: number, capo: number): Playback {
  const shapeSemitones = transposeOffset - capo
  const shapeKey = transposeKey(originalKey, shapeSemitones)
  return {
    playingKey: transposeKey(originalKey, transposeOffset),
    shapeKey,
    shapeSemitones,
    useFlats: shouldUseFlatsForKey(shapeKey),
  }
}
