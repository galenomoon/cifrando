export type OpenTab = {
  key: string
  path: string
  title: string
}

const STORAGE_KEY = 'cifrando:open-tabs'
const MAXIMUM_TABS = 12
const listeners = new Set<() => void>()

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
  if (existingTab?.title === tab.title && existingTab.path === tab.path) return
  if (existingTab) return replaceTabs(openTabs.map(candidate => (candidate.key === tab.key ? tab : candidate)))
  replaceTabs([...openTabs, tab].slice(-MAXIMUM_TABS))
}

export function closeTab(key: string): string | null {
  const closedIndex = openTabs.findIndex(tab => tab.key === key)
  const remainingTabs = openTabs.filter(tab => tab.key !== key)
  replaceTabs(remainingTabs)
  const neighborTab = remainingTabs[Math.min(closedIndex, remainingTabs.length - 1)]
  return neighborTab?.path ?? null
}

export function closeTabsMatching(predicate: (tab: OpenTab) => boolean) {
  replaceTabs(openTabs.filter(tab => !predicate(tab)))
}

export function forgetOpenTabs() {
  replaceTabs([])
}

export function subscribeToOpenTabs(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
