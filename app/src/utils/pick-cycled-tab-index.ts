export function pickCycledTabIndex(activeIndex: number, step: 1 | -1, tabCount: number) {
  const startIndex = activeIndex < 0 && step < 0 ? 0 : activeIndex
  return (startIndex + step + tabCount) % tabCount
}
