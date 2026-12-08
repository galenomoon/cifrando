import { describe, expect, it } from 'vitest'
import { readMonotonicTime } from './read-monotonic-time'

describe('readMonotonicTime', () => {
  it('nunca repete nem volta, mesmo no mesmo milissegundo', () => {
    const timestamps = Array.from({ length: 50 }, readMonotonicTime)
    expect(timestamps.every((timestamp, index) => index === 0 || timestamp > timestamps[index - 1])).toBe(true)
  })
})
