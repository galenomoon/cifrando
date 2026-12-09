import { useState } from 'react'

const STORAGE_PREFIX = 'cifrando:sidebar-collapsed:'

function readCollapsed(groupKey: string) {
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${groupKey}`) === '1'
  } catch {
    return false
  }
}

function writeCollapsed(groupKey: string, isCollapsed: boolean) {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${groupKey}`, isCollapsed ? '1' : '0')
  } catch {
    return
  }
}

export function useCollapsedGroup(groupKey: string) {
  const [isCollapsed, setIsCollapsed] = useState(() => readCollapsed(groupKey))

  function toggleCollapsed() {
    setIsCollapsed(current => {
      writeCollapsed(groupKey, !current)
      return !current
    })
  }

  return { isCollapsed, toggleCollapsed }
}
