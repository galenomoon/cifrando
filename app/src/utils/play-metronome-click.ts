export type ClickSound = 'accent' | 'beat' | 'stick'

type ClickVoice = {
  frequencyHertz: number
  durationSeconds: number
  waveform: OscillatorType
}

const CLICK_VOICES: Record<ClickSound, ClickVoice> = {
  accent: { frequencyHertz: 1760, durationSeconds: 0.04, waveform: 'sine' },
  beat: { frequencyHertz: 1175, durationSeconds: 0.04, waveform: 'sine' },
  stick: { frequencyHertz: 2600, durationSeconds: 0.018, waveform: 'square' },
}
const CLICK_PEAK_GAIN = 0.6
const SILENT_GAIN = 0.0001

export function playMetronomeClick(audioContext: AudioContext, startsAt: number, sound: ClickSound) {
  const voice = CLICK_VOICES[sound]
  const oscillator = audioContext.createOscillator()
  const gain = audioContext.createGain()
  oscillator.type = voice.waveform
  oscillator.frequency.value = voice.frequencyHertz
  gain.gain.setValueAtTime(CLICK_PEAK_GAIN, startsAt)
  gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, startsAt + voice.durationSeconds)
  oscillator.connect(gain)
  gain.connect(audioContext.destination)
  oscillator.start(startsAt)
  oscillator.stop(startsAt + voice.durationSeconds)
}
