import { describe, expect, it, vi } from 'vitest'
import { forgetPreviewSongs, readPreviewSong, rememberPreviewSong, subscribeToPreviewSongs } from './preview-songs-store'

const PREVIEW = { sourceUrl: 'https://www.cifraclub.com.br/a/b/', title: 'B', artist: 'A', originalKey: 'C', content: 'C' }

describe('prévias do Cifra Club', () => {
  it('lembra a prévia pelo endereço e avisa quem está ouvindo', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeToPreviewSongs(listener)
    rememberPreviewSong(PREVIEW)
    expect(readPreviewSong(PREVIEW.sourceUrl)).toEqual(PREVIEW)
    expect(readPreviewSong(null)).toBeUndefined()
    forgetPreviewSongs()
    expect(readPreviewSong(PREVIEW.sourceUrl)).toBeUndefined()
    unsubscribe()
    rememberPreviewSong(PREVIEW)
    expect(listener).toHaveBeenCalledTimes(2)
  })
})
