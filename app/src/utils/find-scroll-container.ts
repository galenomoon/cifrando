export function findScrollContainer(element: HTMLElement | null) {
  return element?.closest<HTMLElement>('[data-scroll-container]') ?? null
}
