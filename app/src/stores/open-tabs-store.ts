export type OpenTab = {
  key: string
  path: string
  title: string
  search?: string
}

const STORAGE_KEY = 'cifrando:open-tabs'
const MAXIMUM_TABS = 12
const listeners = new Set<() => void>()
const recentlyClosedTabs: { tab: OpenTab; index: number }[] = []

function readStoredTabs(): OpenTab[] {
  try {
    const storedTabs = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(storedTabs)) return []
    return storedTabs.filter(tab => typeof tab?.key === 'string')
  } catch {
    return []
  }
}

let openTabs: OpenTab[] = readStoredTabs()

function persistTabs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(openTabs))
  } catch {
    return
  }
}

function replaceTabs(nextTabs: OpenTab[]) {
  openTabs = nextTabs
  persistTabs()
  listeners.forEach(notify => notify())
}

export function readOpenTabs() {
  return openTabs
}

export function openTab(tab: OpenTab) {
  const existingTab = openTabs.find(candidate => candidate.key === tab.key)
  if (existingTab?.title === tab.title && existingTab.path === tab.path && existingTab.search === tab.search) return
  if (existingTab) return replaceTabs(openTabs.map(candidate => (candidate.key === tab.key ? tab : candidate)))
  replaceTabs([...openTabs, tab].slice(-MAXIMUM_TABS))
}

export function replaceTab(previousKey: string, nextTab: OpenTab) {
  if (!openTabs.some(tab => tab.key === previousKey)) return openTab(nextTab)
  replaceTabs(openTabs.filter(tab => tab.key !== nextTab.key).map(tab => (tab.key === previousKey ? nextTab : tab)))
}

export function closeTab(key: string): string | null {
  const closedIndex = openTabs.findIndex(tab => tab.key === key)
  if (closedIndex >= 0) recentlyClosedTabs.push({ tab: openTabs[closedIndex], index: closedIndex })
  recentlyClosedTabs.splice(0, recentlyClosedTabs.length - MAXIMUM_TABS)
  const remainingTabs = openTabs.filter(tab => tab.key !== key)
  replaceTabs(remainingTabs)
  const neighborTab = remainingTabs[Math.min(closedIndex, remainingTabs.length - 1)]
  return neighborTab ? `${neighborTab.path}${neighborTab.search ?? ''}` : null
}

export function reopenLastClosedTab(): OpenTab | null {
  const lastClosed = recentlyClosedTabs.pop()
  if (!lastClosed) return null
  const tabsWithoutDuplicate = openTabs.filter(tab => tab.key !== lastClosed.tab.key)
  const insertionIndex = Math.min(lastClosed.index, tabsWithoutDuplicate.length)
  replaceTabs([...tabsWithoutDuplicate.slice(0, insertionIndex), lastClosed.tab, ...tabsWithoutDuplicate.slice(insertionIndex)].slice(-MAXIMUM_TABS))
  return lastClosed.tab
}

export function moveTab(key: string, targetIndex: number) {
  const movingTab = openTabs.find(tab => tab.key === key)
  if (!movingTab) return
  const otherTabs = openTabs.filter(tab => tab.key !== key)
  replaceTabs([...otherTabs.slice(0, targetIndex), movingTab, ...otherTabs.slice(targetIndex)])
}

export function closeTabsMatching(predicate: (tab: OpenTab) => boolean) {
  const reopenableTabs = recentlyClosedTabs.filter(closed => !predicate(closed.tab))
  recentlyClosedTabs.splice(0, recentlyClosedTabs.length, ...reopenableTabs)
  replaceTabs(openTabs.filter(tab => !predicate(tab)))
}

export function forgetOpenTabs() {
  recentlyClosedTabs.length = 0
  replaceTabs([])
}

export function subscribeToOpenTabs(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
