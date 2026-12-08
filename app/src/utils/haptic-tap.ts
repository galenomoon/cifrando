import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle } from '@capacitor/haptics'

const TAP_VIBRATION_MS = 8

export function playHapticTap() {
  if (Capacitor.isNativePlatform()) return void Haptics.impact({ style: ImpactStyle.Light }).catch(() => undefined)
  if (!('vibrate' in navigator)) return
  navigator.vibrate(TAP_VIBRATION_MS)
}
