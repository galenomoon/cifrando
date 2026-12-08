let lastTimestamp = 0

export function readMonotonicTime() {
  lastTimestamp = Math.max(Date.now(), lastTimestamp + 1)
  return lastTimestamp
}
