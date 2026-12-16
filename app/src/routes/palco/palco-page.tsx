import { canEditSetlist, numberSetlistSongs } from '@cifrando/core'
import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { readStageSetlist } from '../../database/stage-setlist'
import { useWakeLock } from '../../hooks/use-wake-lock'
import { playHapticTap } from '../../utils/haptic-tap'
import { StageFooter } from './_components/stage-footer'
import { StageSetlistOverlay } from './_components/stage-setlist-overlay'
import { StageSettingsMenu } from './_components/stage-settings-menu'
import { StageSlide } from './_components/stage-slide'
import { useStageKeyboard } from './_hooks/use-stage-keyboard'
import { useIdleReveal } from './_hooks/use-idle-reveal'
import { useStagePointer } from './_hooks/use-stage-pointer'

type OpenPanel = 'list' | 'settings' | null

function leaveFullscreen() {
  if (!document.fullscreenElement) return
  document.exitFullscreen().catch(() => undefined)
}

export function PalcoPage() {
  const { setlistId = '', itemIndex = '0' } = useParams()
  const navigate = useNavigate()
  const stage = useLiveQuery(() => readStageSetlist(setlistId), [setlistId])
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null)
  const [fontBias, setFontBias] = useState(0)
  const [enterDirection, setEnterDirection] = useState<'forward' | 'backward' | null>(null)
  const [currentNeedsScroll, setCurrentNeedsScroll] = useState(false)
  const [isAutoScrolling, setIsAutoScrolling] = useState(false)
  const stopAutoScroll = useCallback(() => setIsAutoScrolling(false), [])
  useWakeLock()

  const entryCount = stage?.entries.length ?? 0
  const currentIndex = Math.min(Math.max(0, Number(itemIndex) || 0), Math.max(0, entryCount - 1))
  const latestIndexRef = useRef(currentIndex)

  useEffect(() => {
    latestIndexRef.current = currentIndex
  }, [currentIndex])

  const goToIndex = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= entryCount) return
      setEnterDirection(targetIndex > latestIndexRef.current ? 'forward' : 'backward')
      latestIndexRef.current = targetIndex
      setOpenPanel(null)
      setIsAutoScrolling(false)
      playHapticTap()
      navigate(`/palco/${setlistId}/${targetIndex}`, { replace: true })
    },
    [entryCount, navigate, setlistId]
  )
  const stepStage = useCallback((direction: 1 | -1) => goToIndex(latestIndexRef.current + direction), [goToIndex])
  const exitStage = useCallback(() => {
    leaveFullscreen()
    navigate(`/repertorios/${setlistId}`, { replace: true })
  }, [navigate, setlistId])
  useStageKeyboard(stepStage, exitStage)

  const currentEntry = stage?.entries[currentIndex]
  const { isRevealed: isFooterRevealed, toggleReveal: toggleFooter } = useIdleReveal(openPanel !== null, currentIndex)
  const pointerHandlers = useStagePointer({
    isBreak: currentEntry?.kind === 'break',
    hasOpenPanel: openPanel !== null,
    onStep: stepStage,
    onClosePanels: () => setOpenPanel(null),
    onCenterTap: toggleFooter,
  })

  if (stage === undefined) return <div className="h-full bg-stage" />
  if (stage === null || !currentEntry) {
    return (
      <div className="grid h-full place-items-center bg-stage text-center text-stage-muted">
        <div>
          <p className="mb-4">Este repertório não tem músicas para tocar.</p>
          <button type="button" onClick={exitStage} className="h-11 rounded-xl bg-stage-line px-5 font-semibold text-stage-text">
            Voltar
          </button>
        </div>
      </div>
    )
  }
  const songNumbers = numberSetlistSongs(stage.entries)
  const renderedIndexes = [currentIndex - 1, currentIndex, currentIndex + 1].filter(index => index >= 0 && index < entryCount)

  return (
    <div className="relative flex h-full flex-col bg-stage text-stage-text select-none" aria-label={`Palco: ${stage.setlist.name}`}>
      <div className="relative min-h-0 flex-1 touch-pan-y overflow-hidden px-4 pt-[calc(14px+var(--safe-area-inset-top,env(safe-area-inset-top)))] pb-2 md:px-10" {...pointerHandlers}>
        <div className="relative h-full">
          {renderedIndexes.map(index => (
            <StageSlide
              key={stage.entries[index].id}
              entry={stage.entries[index]}
              isCurrent={index === currentIndex}
              fontBias={fontBias}
              enterDirection={enterDirection}
              isAutoScrolling={isAutoScrolling}
              onScrollNeedChange={setCurrentNeedsScroll}
              onAutoScrollStop={stopAutoScroll}
            />
          ))}
        </div>
      </div>
      <div data-testid="stage-footer" data-revealed={isFooterRevealed} className={`grid transition-[grid-template-rows] duration-200 ${isFooterRevealed ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="min-h-0 overflow-hidden">
          <StageFooter
            entries={stage.entries}
            currentIndex={currentIndex}
            songNumber={songNumbers.get(currentEntry.id) ?? null}
            songTotal={songNumbers.size}
            onOpenList={() => setOpenPanel(openPanel === 'list' ? null : 'list')}
            onOpenSettings={() => setOpenPanel(openPanel === 'settings' ? null : 'settings')}
            canAutoScroll={currentEntry.kind === 'song' && currentNeedsScroll}
            isAutoScrolling={isAutoScrolling}
            onToggleAutoScroll={() => setIsAutoScrolling(current => !current)}
          />
        </div>
      </div>
      {openPanel === 'settings' && <StageSettingsMenu entry={currentEntry} canEditShowKey={canEditSetlist(stage.setlist.role)} fontBias={fontBias} onFontBiasChange={setFontBias} onExit={exitStage} />}
      {openPanel === 'list' && (
        <StageSetlistOverlay
          setlistName={stage.setlist.name}
          entries={stage.entries}
          currentIndex={currentIndex}
          onSelect={goToIndex}
          onClose={() => setOpenPanel(null)}
        />
      )}
    </div>
  )
}
