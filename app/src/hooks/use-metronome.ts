import { computeSecondsPerBeat, isAccentedBeat } from '@cifrando/core'
import { useEffect, useRef, useState } from 'react'
import { playMetronomeClick } from '../utils/play-metronome-click'

const BEATS_PER_BAR = 4
const SCHEDULE_AHEAD_SECONDS = 0.1
const SCHEDULER_INTERVAL_MILLISECONDS = 25
const FIRST_BEAT_DELAY_SECONDS = 0.05

export function useMetronome(tempo: number) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentBeat, setCurrentBeat] = useState<number | null>(null)
  const tempoRef = useRef(tempo)

  useEffect(() => {
    tempoRef.current = tempo
  }, [tempo])

  useEffect(() => {
    if (!isPlaying) return
    const audioContext = new AudioContext()
    const pendingBeatTimers = new Set<number>()
    let nextBeatTime = audioContext.currentTime + FIRST_BEAT_DELAY_SECONDS
    let beatIndex = 0

    function scheduleUpcomingBeats() {
      while (nextBeatTime < audioContext.currentTime + SCHEDULE_AHEAD_SECONDS) {
        const scheduledBeat = beatIndex % BEATS_PER_BAR
        playMetronomeClick(audioContext, nextBeatTime, isAccentedBeat(beatIndex, BEATS_PER_BAR))
        const timer = window.setTimeout(() => {
          pendingBeatTimers.delete(timer)
          setCurrentBeat(scheduledBeat)
        }, (nextBeatTime - audioContext.currentTime) * 1000)
        pendingBeatTimers.add(timer)
        nextBeatTime += computeSecondsPerBeat(tempoRef.current)
        beatIndex += 1
      }
    }

    scheduleUpcomingBeats()
    const schedulerId = window.setInterval(scheduleUpcomingBeats, SCHEDULER_INTERVAL_MILLISECONDS)
    return () => {
      window.clearInterval(schedulerId)
      pendingBeatTimers.forEach(timer => window.clearTimeout(timer))
      setCurrentBeat(null)
      void audioContext.close()
    }
  }, [isPlaying])

  return { isPlaying, currentBeat, beatsPerBar: BEATS_PER_BAR, toggleMetronome: () => setIsPlaying(wasPlaying => !wasPlaying) }
}
