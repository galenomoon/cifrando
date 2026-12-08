import { shiftNote } from './transpose'

const FLAT_KEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']
const KEY_RE = /^([A-G][#b]?)(m?)$/

export function shouldUseFlatsForKey(key: string): boolean {
  return FLAT_KEYS.includes(key)
}

export function transposeKey(key: string, semitones: number): string {
  const match = key.match(KEY_RE)
  if (!match) return ''
  const [, root, minorSuffix] = match
  const flatKey = shiftNote(root, semitones, true) + minorSuffix
  if (shouldUseFlatsForKey(flatKey)) return flatKey
  return shiftNote(root, semitones, false) + minorSuffix
}
