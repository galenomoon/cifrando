const TAP_VIBRATION_MS = 8

export function playHapticTap() {
  if (!('vibrate' in navigator)) return
  navigator.vibrate(TAP_VIBRATION_MS)
}
