import { useEffect } from 'react'

export function useWakeLock() {
  useEffect(() => {
    let wakeLock: WakeLockSentinel | null = null
    let isActive = true

    async function requestWakeLock() {
      if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return
      wakeLock = await navigator.wakeLock.request('screen').catch(() => null)
      if (!isActive) await wakeLock?.release()
    }

    requestWakeLock()
    document.addEventListener('visibilitychange', requestWakeLock)
    return () => {
      isActive = false
      document.removeEventListener('visibilitychange', requestWakeLock)
      wakeLock?.release().catch(() => undefined)
    }
  }, [])
}
