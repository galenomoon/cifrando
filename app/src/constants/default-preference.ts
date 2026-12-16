import { DEFAULT_BEATS_PER_BAR, NO_TEMPO } from '@cifrando/core'
import type { SongPreference } from '../database/song-preference'

export const DEFAULT_PREFERENCE: Omit<SongPreference, 'songId' | 'updatedAt' | 'dirty'> = {
  transposeOffset: 0,
  capo: 0,
  fontSize: 15,
  columns: 'one',
  simplify: false,
  scrollSpeed: 1,
  tempo: NO_TEMPO,
  beatsPerBar: DEFAULT_BEATS_PER_BAR,
}

export const FONT_SIZE_RANGE = { min: 12, max: 26 }
export const CAPO_RANGE = { min: 0, max: 11 }
export const SCROLL_SPEEDS = [0.5, 1, 1.5, 2, 2.5]
