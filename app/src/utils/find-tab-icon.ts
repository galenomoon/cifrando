import { FALLBACK_TAB_ICON, TAB_ICONS_BY_PATH } from '../constants/tab-icons'

export function findTabIcon(path: string) {
  return TAB_ICONS_BY_PATH.find(({ pattern }) => pattern.test(path))?.icon ?? FALLBACK_TAB_ICON
}
