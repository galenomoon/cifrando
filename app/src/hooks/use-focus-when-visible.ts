import { useEffect, useRef } from 'react'

export function useFocusWhenVisible<Element extends HTMLElement>() {
  const elementRef = useRef<Element>(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element?.getClientRects().length) return
    element.focus()
  }, [])

  return elementRef
}
