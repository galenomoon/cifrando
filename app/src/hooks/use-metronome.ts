import { computeSecondsPerBeat, isAccentedBeat, isLastCountInBeat, shouldScheduleBeat } from '@cifrando/core'
import type { BeatsPerBar, MetronomeMode } from '@cifrando/core'
import { useEffect, useRef, useState } from 'react'
import { playMetronomeClick } from '../utils/play-metronome-click'
import type { ClickSound } from '../utils/play-metronome-click'

const SCHEDULE_AHEAD_SECONDS = 0.1
const SCHEDULER_INTERVAL_MILLISECONDS = 25
const FIRST_BEAT_DELAY_SECONDS = 0.05

function pickClickSound(mode: MetronomeMode, beatIndex: number, beatsPerBar: BeatsPerBar): ClickSound {
  if (mode === 'countIn') return 'stick'
  if (isAccentedBeat(beatIndex, beatsPerBar)) return 'accent'
  return 'beat'
}

export function useMetronome(tempo: number, beatsPerBar: BeatsPerBar) {
  const [activeMode, setActiveMode] = useState<MetronomeMode | null>(null)
  const [currentBeat, setCurrentBeat] = useState<number | null>(null)
  const tempoRef = useRef(tempo)
  const beatsPerBarRef = useRef(beatsPerBar)

  useEffect(() => {
    tempoRef.current = tempo
    beatsPerBarRef.current = beatsPerBar
  }, [tempo, beatsPerBar])

  useEffect(() => {
    if (!activeMode) return
    const mode = activeMode
    const audioContext = new AudioContext()
    const pendingTimers = new Set<number>()
    let nextBeatTime = audioContext.currentTime + FIRST_BEAT_DELAY_SECONDS
    let beatIndex = 0

    function runAt(beatTime: number, action: () => void) {
      const timer = window.setTimeout(() => {
        pendingTimers.delete(timer)
        action()
      }, (beatTime - audioContext.currentTime) * 1000)
      pendingTimers.add(timer)
    }

    function scheduleUpcomingBeats() {
      while (shouldScheduleBeat(mode, beatIndex, beatsPerBarRef.current) && nextBeatTime < audioContext.currentTime + SCHEDULE_AHEAD_SECONDS) {
        const beatsInBar = beatsPerBarRef.current
        const scheduledBeat = beatIndex % beatsInBar
        const secondsPerBeat = computeSecondsPerBeat(tempoRef.current)
        playMetronomeClick(audioContext, nextBeatTime, pickClickSound(mode, beatIndex, beatsInBar))
        runAt(nextBeatTime, () => setCurrentBeat(scheduledBeat))
        if (isLastCountInBeat(mode, beatIndex, beatsInBar)) runAt(nextBeatTime + secondsPerBeat, () => setActiveMode(null))
        nextBeatTime += secondsPerBeat
        beatIndex += 1
      }
    }

    scheduleUpcomingBeats()
    const schedulerId = window.setInterval(scheduleUpcomingBeats, SCHEDULER_INTERVAL_MILLISECONDS)
    return () => {
      window.clearInterval(schedulerId)
      pendingTimers.forEach(timer => window.clearTimeout(timer))
      setCurrentBeat(null)
      void audioContext.close()
    }
  }, [activeMode])

  function toggleMode(mode: MetronomeMode) {
    setActiveMode(currentMode => (currentMode === mode ? null : mode))
  }

  return { activeMode, currentBeat, toggleMode }
}
