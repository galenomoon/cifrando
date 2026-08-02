'use client'

import { useState, useEffect } from 'react'

const THEME_KEY = 'cifrando:viewer-theme'

export function useViewerTheme(defaultIsDark: boolean): [boolean, () => void] {
  const [isDark, setIsDark] = useState(defaultIsDark)

  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored !== null) setIsDark(stored === 'dark')
  }, [])

  function toggleDark() {
    setIsDark(previous => {
      const next = !previous
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light')
      return next
    })
  }

  return [isDark, toggleDark]
}
