import type { OpenTab } from '../stores/open-tabs-store'

export function buildTabHref(tab: OpenTab) {
  return `${tab.path}${tab.search ?? ''}`
}
