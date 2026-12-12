import { findSectionAtBar, listSections } from '@cifrando/core'
import { useEffect, useMemo } from 'react'
import { scrollToSheetBlock } from '../utils/scroll-to-sheet-block'
import { useFollowLogicSetting } from './use-follow-logic-setting'
import { useMidiSync } from './use-midi-sync'

export function useFollowLogic(content: string, setAutoScroll: (isScrolling: boolean) => void) {
  const isFollowing = useFollowLogicSetting()
  const { hasSignal, isPlaying, bar } = useMidiSync()
  const sections = useMemo(() => listSections(content), [content])
  const hasBarMarkers = sections.some(section => section.bar !== null)
  const isTrackingSections = isFollowing && hasSignal && hasBarMarkers
  const activeBlockIndex = isTrackingSections ? (findSectionAtBar(sections, bar)?.blockIndex ?? null) : null
  const shouldMirrorTransport = isFollowing && hasSignal && !hasBarMarkers

  useEffect(() => {
    if (activeBlockIndex === null) return
    scrollToSheetBlock(activeBlockIndex)
  }, [activeBlockIndex])

  useEffect(() => {
    if (!shouldMirrorTransport) return
    setAutoScroll(isPlaying)
  }, [shouldMirrorTransport, isPlaying, setAutoScroll])

  return activeBlockIndex
}
