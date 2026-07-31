'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const SPEED_VALUES = [0.3, 0.6, 1.0, 1.5, 2.2]
const SPEED_LABELS = ['0.5×', '0.6×', '1×', '1.5×', '2×']

type Props = {
  onClose: () => void
}

export function AutoScrollFab({ onClose }: Props) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolling, setIsScrolling] = useState(false)
  const [speedLevel, setSpeedLevel] = useState(2)
  const animationFrameRef = useRef<number | null>(null)

  const stopScroll = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    setIsScrolling(false)
  }, [])

  const startScroll = useCallback((level: number) => {
    const speed = SPEED_VALUES[level]
    function step() {
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight
      if (window.scrollY >= maxScrollY) {
        setIsScrolling(false)
        animationFrameRef.current = null
        return
      }
      window.scrollBy(0, speed)
      animationFrameRef.current = requestAnimationFrame(step)
    }
    animationFrameRef.current = requestAnimationFrame(step)
    setIsScrolling(true)
  }, [])

  const toggleScroll = useCallback(() => {
    if (isScrolling) {
      stopScroll()
      return
    }
    startScroll(speedLevel)
  }, [isScrolling, speedLevel, startScroll, stopScroll])

  const changeSpeed = useCallback((delta: number) => {
    const newLevel = Math.max(0, Math.min(4, speedLevel + delta))
    setSpeedLevel(newLevel)
    if (!isScrolling) return
    stopScroll()
    startScroll(newLevel)
  }, [speedLevel, isScrolling, stopScroll, startScroll])

  const handleClose = useCallback(() => {
    stopScroll()
    onClose()
  }, [stopScroll, onClose])

  useEffect(() => () => stopScroll(), [stopScroll])

  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col items-center gap-2">
      {isMenuOpen && (
        <>
          <button
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-[#1e2130] border border-[#2a2e3d] text-[#545870] text-xs flex items-center justify-center hover:text-[#c8cdd6] transition-colors"
          >
            ✕
          </button>
          <button
            onClick={toggleScroll}
            className="w-9 h-9 rounded-full bg-[#1e2130] border border-[#2a2e3d] text-sm flex items-center justify-center transition-colors"
            style={{ color: isScrolling ? '#2DDBFE' : '#c8cdd6' }}
          >
            {isScrolling ? '⏸' : '▶'}
          </button>
          <div className="flex items-center gap-1 bg-[#1e2130] border border-[#2a2e3d] rounded-full px-2 py-1">
            <button
              onClick={() => changeSpeed(-1)}
              disabled={speedLevel === 0}
              className="text-[#545870] hover:text-[#c8cdd6] transition-colors disabled:opacity-30 text-xs w-4 text-center"
            >
              −
            </button>
            <span className="text-[10px] text-[#c8cdd6] w-7 text-center">{SPEED_LABELS[speedLevel]}</span>
            <button
              onClick={() => changeSpeed(1)}
              disabled={speedLevel === 4}
              className="text-[#545870] hover:text-[#c8cdd6] transition-colors disabled:opacity-30 text-xs w-4 text-center"
            >
              +
            </button>
          </div>
        </>
      )}
      <button
        onClick={() => setIsMenuOpen(open => !open)}
        className="w-14 h-14 rounded-full flex items-center justify-center text-lg transition-all shadow-lg border"
        style={{
          backgroundColor: isScrolling ? '#2DDBFE' : '#1e2130',
          color: isScrolling ? '#0f1117' : '#c8cdd6',
          borderColor: isScrolling ? '#2DDBFE' : '#2a2e3d',
        }}
      >
        {isScrolling ? '⏸' : '⏩'}
      </button>
    </div>
  )
}
