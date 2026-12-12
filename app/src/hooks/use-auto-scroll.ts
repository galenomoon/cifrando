import { useCallback, useState } from 'react'
import type { RefObject } from 'react'
import { useScrollAnimation } from './use-scroll-animation'

function findScrollContainer(element: HTMLElement | null) {
  return element?.closest<HTMLElement>('[data-scroll-container]') ?? null
}

export function useAutoScroll(anchorRef: RefObject<HTMLElement | null>, speed: number) {
  const [isScrolling, setIsScrolling] = useState(false)
  const stopAutoScroll = useCallback(() => setIsScrolling(false), [])
  useScrollAnimation(() => findScrollContainer(anchorRef.current), isScrolling, speed, stopAutoScroll)
  const toggleAutoScroll = useCallback(() => setIsScrolling(current => !current), [])
  return { isScrolling, toggleAutoScroll, setAutoScroll: setIsScrolling }
}
