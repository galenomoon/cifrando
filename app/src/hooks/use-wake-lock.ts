import { KeepAwake } from '@capacitor-community/keep-awake'
import { Capacitor } from '@capacitor/core'
import { useEffect } from 'react'

function keepNativeScreenAwake() {
  KeepAwake.keepAwake().catch(() => undefined)
  return () => {
    KeepAwake.allowSleep().catch(() => undefined)
  }
}

function keepBrowserScreenAwake() {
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
}

export function useWakeLock() {
  useEffect(() => {
    if (Capacitor.isNativePlatform()) return keepNativeScreenAwake()
    return keepBrowserScreenAwake()
  }, [])
}
