'use client'

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'cifrando-color-scheme'

export function useColorScheme() {
  const [isDark, setIsDarkState] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')

    const applyStored = () => {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored !== null) {
        setIsDarkState(stored === 'dark')
      } else {
        setIsDarkState(mq.matches)
      }
    }

    applyStored()

    const handleMqChange = () => {
      if (localStorage.getItem(STORAGE_KEY) === null) {
        setIsDarkState(mq.matches)
      }
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setIsDarkState(e.newValue === 'dark')
      }
    }

    mq.addEventListener('change', handleMqChange)
    window.addEventListener('storage', handleStorage)

    return () => {
      mq.removeEventListener('change', handleMqChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const setIsDark = useCallback((updater: boolean | ((prev: boolean) => boolean)) => {
    setIsDarkState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: next ? 'dark' : 'light' }))
      return next
    })
  }, [])

  return [isDark, setIsDark] as const
}
