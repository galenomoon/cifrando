'use client'

import { useEffect, useState } from 'react'

export function useScrollDirection(): 'up' | 'down' {
  const [direction, setDirection] = useState<'up' | 'down'>('up')

  useEffect(() => {
    let lastY = window.scrollY

    function handleScroll() {
      const currentY = window.scrollY
      if (currentY === 0) {
        setDirection('up')
        lastY = 0
        return
      }
      if (Math.abs(currentY - lastY) < 10) return
      setDirection(currentY > lastY ? 'down' : 'up')
      lastY = currentY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return direction
}
