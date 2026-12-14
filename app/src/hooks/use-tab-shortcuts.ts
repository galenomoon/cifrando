import { useLayoutEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { readOpenTabs, reopenLastClosedTab } from '../stores/open-tabs-store'
import { buildTabHref } from '../utils/build-tab-href'
import { pickCycledTabIndex } from '../utils/pick-cycled-tab-index'
import { readTabShortcut } from '../utils/read-tab-shortcut'
import type { TabShortcut } from '../utils/read-tab-shortcut'
import { useCloseTab } from './use-close-tab'
import { useStartComposition } from './use-start-composition'

export function useTabShortcuts() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const closeAndMoveToNeighbor = useCloseTab()
  const startComposition = useStartComposition()

  function findShortcutTarget(shortcut: Exclude<TabShortcut, { kind: 'create' | 'reopen' }>) {
    const tabs = readOpenTabs()
    const activeIndex = tabs.findIndex(tab => tab.path === pathname)
    if (shortcut.kind === 'select') return tabs.at(shortcut.position)
    if (shortcut.kind === 'close') return tabs[activeIndex]
    if (tabs.length === 0) return undefined
    return tabs[pickCycledTabIndex(activeIndex, shortcut.step, tabs.length)]
  }

  function runTabShortcut(event: KeyboardEvent) {
    const shortcut = readTabShortcut(event)
    if (!shortcut) return
    if (shortcut.kind === 'create') {
      event.preventDefault()
      return startComposition()
    }
    if (shortcut.kind === 'reopen') {
      event.preventDefault()
      const reopenedTab = reopenLastClosedTab()
      if (reopenedTab) navigate(buildTabHref(reopenedTab))
      return
    }
    const target = findShortcutTarget(shortcut)
    if (!target) return
    event.preventDefault()
    if (shortcut.kind === 'close') return closeAndMoveToNeighbor(target.key, target.path)
    navigate(buildTabHref(target))
  }

  useLayoutEffect(() => {
    window.addEventListener('keydown', runTabShortcut)
    return () => window.removeEventListener('keydown', runTabShortcut)
  })
}
