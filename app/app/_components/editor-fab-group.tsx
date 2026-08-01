'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { FiSave, FiEye, FiUsers, FiUserX, FiType, FiChevronsDown } from 'react-icons/fi'
import { MdMusicNote, MdTune } from 'react-icons/md'
import { FabButton, BottomSheet } from './fab-helpers'

const SPEED_VALUES = [0.3, 0.6, 1.0, 1.5, 2.2] as const
const SPEED_LABELS = ['0.5×', '0.8×', '1×', '1.5×', '2×']

const MAJOR_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C#', 'Db', 'Eb', 'F#', 'Ab', 'Bb', 'Gb']
const MINOR_KEYS = ['Cm', 'Dm', 'Em', 'Fm', 'Gm', 'Am', 'Bm', 'C#m', 'Dbm', 'Ebm', 'F#m', 'Abm', 'Bbm', 'Gbm']

type Sheet = 'fontSize' | 'key' | 'autoscroll' | null

type Props = {
  isSaving: boolean
  isPublic: boolean
  toolbarVisible: boolean
  fontSize: number
  keyName: string
  onSave: () => void
  onTogglePreview: () => void
  onTogglePublic: () => void
  onToggleChordMode: () => void
  onFontSizeChange: (size: number) => void
  onKeyChange: (key: string) => void
}

export function EditorFabGroup({
  isSaving,
  isPublic,
  toolbarVisible,
  fontSize,
  keyName,
  onSave,
  onTogglePreview,
  onTogglePublic,
  onToggleChordMode,
  onFontSizeChange,
  onKeyChange,
}: Props) {
  const [activeSheet, setActiveSheet] = useState<Sheet>(null)
  const [isScrolling, setIsScrolling] = useState(false)
  const [speedLevel, setSpeedLevel] = useState(2)
  const animationFrameRef = useRef<number | null>(null)

  const stopScroll = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    setIsScrolling(false)
  }, [])

  const startScroll = useCallback((level: number) => {
    const speed = SPEED_VALUES[level]
    function step() {
      const maxScrollY = document.documentElement.scrollHeight - window.innerHeight
      if (window.scrollY >= maxScrollY) {
        setIsScrolling(false)
        animationFrameRef.current = null
        return
      }
      window.scrollBy(0, speed)
      animationFrameRef.current = requestAnimationFrame(step)
    }
    animationFrameRef.current = requestAnimationFrame(step)
    setIsScrolling(true)
  }, [])

  const toggleScroll = useCallback(() => {
    if (isScrolling) {
      stopScroll()
      return
    }
    startScroll(speedLevel)
  }, [isScrolling, speedLevel, startScroll, stopScroll])

  const changeSpeed = useCallback((delta: number) => {
    const newLevel = Math.max(0, Math.min(4, speedLevel + delta))
    setSpeedLevel(newLevel)
    if (!isScrolling) return
    stopScroll()
    startScroll(newLevel)
  }, [speedLevel, isScrolling, stopScroll, startScroll])

  useEffect(() => () => stopScroll(), [stopScroll])

  const closeSheet = useCallback(() => setActiveSheet(null), [])
  const toggleSheet = useCallback((sheet: Sheet) => {
    setActiveSheet(s => s === sheet ? null : sheet)
  }, [])

  const fabBottom = toolbarVisible ? 184 : 24

  return (
    <>

      <div
        className="fixed right-4 z-40 flex flex-col items-center gap-2 transition-all duration-300"
        style={{ bottom: `${fabBottom}px` }}
      >
        <FabButton
          icon={<FiChevronsDown size={18} />}
          active={isScrolling}
          onClick={() => toggleSheet('autoscroll')}
          title="Rolagem automática"
        />
        <FabButton
          icon={<MdTune size={19} />}
          onClick={() => toggleSheet('key')}
          title="Tom"
        />
        <FabButton
          icon={<FiType size={17} />}
          onClick={() => toggleSheet('fontSize')}
          title="Tamanho da fonte"
        />
        <FabButton
          icon={<MdMusicNote size={19} />}
          active={toolbarVisible}
          onClick={onToggleChordMode}
          title="Teclado de acordes"
        />
        <FabButton
          icon={isPublic ? <FiUsers size={17} /> : <FiUserX size={17} />}
          active={isPublic}
          onClick={onTogglePublic}
          title={isPublic ? 'Público' : 'Privado'}
        />
        <FabButton
          icon={<FiEye size={17} />}
          onClick={onTogglePreview}
          title="Visualizar"
        />
        <FabButton
          icon={<FiSave size={17} />}
          primary
          loading={isSaving}
          onClick={onSave}
          title="Salvar"
        />
      </div>

      <BottomSheet open={activeSheet === 'fontSize'} onClose={closeSheet} title="Tamanho da fonte">
        <div className="flex items-center justify-center gap-8 py-4">
          <button
            onClick={() => onFontSizeChange(Math.max(11, fontSize - 1))}
            disabled={fontSize <= 11}
            className="w-14 h-14 rounded-full bg-[#1e2130] border border-[#2a2e3d] text-[#c8cdd6] text-2xl flex items-center justify-center hover:bg-[#2a2e3d] transition-colors disabled:opacity-30 active:scale-95"
          >
            −
          </button>
          <span className="text-[#2DDBFE] text-3xl font-mono tabular-nums w-12 text-center">{fontSize}</span>
          <button
            onClick={() => onFontSizeChange(Math.min(24, fontSize + 1))}
            disabled={fontSize >= 24}
            className="w-14 h-14 rounded-full bg-[#1e2130] border border-[#2a2e3d] text-[#c8cdd6] text-2xl flex items-center justify-center hover:bg-[#2a2e3d] transition-colors disabled:opacity-30 active:scale-95"
          >
            +
          </button>
        </div>
        <p className="text-center text-[#3a3f52] text-[10px] pb-2">mín. 11 · máx. 24</p>
      </BottomSheet>

      <BottomSheet open={activeSheet === 'key'} onClose={closeSheet} title="Tom">
        <div className="space-y-3 pb-1">
          <p className="text-[#545870] text-[10px] tracking-widest uppercase">Maior</p>
          <div className="grid grid-cols-7 gap-1.5">
            {MAJOR_KEYS.map(k => (
              <button
                key={k}
                onClick={() => { onKeyChange(k); closeSheet() }}
                className="py-3 rounded-xl text-xs font-bold transition-all duration-150 active:scale-95 border"
                style={{
                  backgroundColor: keyName === k ? '#2DDBFE' : '#1e2130',
                  color: keyName === k ? '#0f1117' : '#c8cdd6',
                  borderColor: keyName === k ? '#2DDBFE' : '#2a2e3d',
                }}
              >
                {k}
              </button>
            ))}
          </div>
          <p className="text-[#545870] text-[10px] tracking-widest uppercase pt-1">Menor</p>
          <div className="grid grid-cols-7 gap-1.5">
            {MINOR_KEYS.map(k => (
              <button
                key={k}
                onClick={() => { onKeyChange(k); closeSheet() }}
                className="py-3 rounded-xl text-xs font-bold transition-all duration-150 active:scale-95 border"
                style={{
                  backgroundColor: keyName === k ? '#2DDBFE' : '#1e2130',
                  color: keyName === k ? '#0f1117' : '#c8cdd6',
                  borderColor: keyName === k ? '#2DDBFE' : '#2a2e3d',
                }}
              >
                {k}
              </button>
            ))}
          </div>
          {keyName && (
            <button
              onClick={() => { onKeyChange(''); closeSheet() }}
              className="w-full py-3 rounded-xl text-xs font-medium transition-all duration-150 active:scale-[0.98] border"
              style={{ color: '#545870', borderColor: '#2a2e3d', backgroundColor: '#1e2130' }}
            >
              Limpar tom
            </button>
          )}
        </div>
      </BottomSheet>

      <BottomSheet open={activeSheet === 'autoscroll'} onClose={closeSheet} title="Rolagem automática">
        <div className="space-y-3 pb-2">
          <div className="flex gap-2">
            {SPEED_LABELS.map((label, i) => (
              <button
                key={i}
                onClick={() => changeSpeed(i - speedLevel)}
                className="flex-1 py-3 rounded-xl text-xs font-bold transition-all duration-150 active:scale-95 border"
                style={{
                  backgroundColor: speedLevel === i ? '#2DDBFE' : '#1e2130',
                  color: speedLevel === i ? '#0f1117' : '#545870',
                  borderColor: speedLevel === i ? '#2DDBFE' : '#2a2e3d',
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={toggleScroll}
            className="w-full py-4 rounded-xl text-sm font-bold transition-all active:scale-[0.98] border"
            style={{
              backgroundColor: isScrolling ? '#2DDBFE' : '#1e2130',
              color: isScrolling ? '#0f1117' : '#c8cdd6',
              borderColor: isScrolling ? '#2DDBFE' : '#2a2e3d',
            }}
          >
            {isScrolling ? '⏸  Pausar' : '▶  Iniciar'}
          </button>
        </div>
      </BottomSheet>
    </>
  )
}
