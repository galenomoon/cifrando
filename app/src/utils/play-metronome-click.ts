const ACCENT_FREQUENCY_HERTZ = 1760
const BEAT_FREQUENCY_HERTZ = 1175
const CLICK_DURATION_SECONDS = 0.04
const CLICK_PEAK_GAIN = 0.6
const SILENT_GAIN = 0.0001

export function playMetronomeClick(audioContext: AudioContext, startsAt: number, isAccent: boolean) {
  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  oscillator.frequency.value = isAccent ? ACCENT_FREQUENCY_HERTZ : BEAT_FREQUENCY_HERTZ
  gain.gain.setValueAtTime(CLICK_PEAK_GAIN, startsAt)
  gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, startsAt + CLICK_DURATION_SECONDS)
  oscillator.connect(gain)
  gain.connect(audioContext.destination)
  oscillator.start(startsAt)
  oscillator.stop(startsAt + CLICK_DURATION_SECONDS)
}
