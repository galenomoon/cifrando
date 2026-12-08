'use client'

import { useState } from 'react'
import { useColorScheme } from '@/hooks/use-color-scheme'

const ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
const MODS  = ['m', '7', 'M7', 'm7', '9', 'sus4', 'dim', 'aug', 'add9', 'sus2', '5', '/']

type Page = 'roots' | 'mods'

type Props = {
  onInsert: (text: string) => void
  visible: boolean
}

export function EditorToolbar({ onInsert, visible }: Props) {
  const [page, setPage] = useState<Page>('roots')
  const [isDark] = useColorScheme()

  if (!visible) return null

  const keys = page === 'roots' ? ROOTS : MODS

  const shellBg   = isDark ? '#0e1118' : '#dde2ef'
  const tabBorder = isDark ? '#1a1f2e' : '#c8cfdf'
  const keyBg     = isDark ? '#161c2b' : '#f0f3fc'
  const keyBorder = isDark ? '#1e2438' : '#c4cbdc'
  const keyShadow = isDark ? '#090c14' : '#b0b8cc'
  const keyColor  = isDark ? '#c8cdd6' : '#374151'
  const rootColor = isDark ? '#2DDBFE' : '#1AAFEA'
  const tabActive = isDark ? '#2DDBFE' : '#1AAFEA'
  const tabInactive = isDark ? '#3a3f52' : '#9ca3af'
  const utilColor = isDark ? '#545870' : '#6b7280'
  const utilHover = isDark ? '#c8cdd6' : '#111827'

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-10"
      style={{ backgroundColor: shellBg, borderTop: `1px solid ${tabBorder}` }}
    >
      {/* Tab bar — 44px touch targets */}
      <div
        className="flex items-stretch"
        style={{ borderBottom: `1px solid ${tabBorder}`, height: 44 }}
      >
        <button
          onClick={() => setPage('roots')}
          className="flex-1 flex items-center justify-center text-[11px] font-bold tracking-[0.12em] uppercase transition-colors"
          style={{
            color: page === 'roots' ? tabActive : tabInactive,
            borderBottom: `2px solid ${page === 'roots' ? tabActive : 'transparent'}`,
          }}
        >
          Notas
        </button>
        <button
          onClick={() => setPage('mods')}
          className="flex-1 flex items-center justify-center text-[11px] font-bold tracking-[0.12em] uppercase transition-colors"
          style={{
            color: page === 'mods' ? tabActive : tabInactive,
            borderBottom: `2px solid ${page === 'mods' ? tabActive : 'transparent'}`,
          }}
        >
          Mods
        </button>

        <div className="w-px self-stretch" style={{ backgroundColor: tabBorder }} />

        {/* Utility buttons */}
        <button
          onClick={() => onInsert(' ')}
          className="w-14 flex items-center justify-center text-[11px] font-bold tracking-widest uppercase transition-colors active:scale-95"
          style={{ color: utilColor }}
          onMouseEnter={e => (e.currentTarget.style.color = utilHover)}
          onMouseLeave={e => (e.currentTarget.style.color = utilColor)}
        >
          SPC
        </button>
        <div className="w-px self-stretch" style={{ backgroundColor: tabBorder }} />
        <button
          onClick={() => onInsert('// ')}
          className="w-14 flex items-center justify-center text-[12px] font-mono italic transition-colors active:scale-95"
          style={{ color: isDark ? '#3a3f52' : '#9ca3af' }}
        >
          //
        </button>
        <div className="w-px self-stretch" style={{ backgroundColor: tabBorder }} />
        <button
          onClick={() => onInsert('\b')}
          className="w-14 flex items-center justify-center text-lg transition-colors active:scale-95"
          style={{ color: utilColor }}
        >
          ⌫
        </button>
      </div>

      {/* Key grid */}
      <div
        className="grid grid-cols-6"
        style={{
          gap: 6,
          padding: `8px 10px calc(8px + env(safe-area-inset-bottom))`,
        }}
      >
        {keys.map(k => (
          <button
            key={k}
            onClick={() => onInsert(k)}
            className="flex items-center justify-center text-xs font-bold rounded-xl transition-all active:scale-95 active:translate-y-px"
            style={{
              height: 52,
              backgroundColor: keyBg,
              color: page === 'roots' ? rootColor : keyColor,
              border: `1px solid ${keyBorder}`,
              boxShadow: `0 3px 0 ${keyShadow}`,
              fontSize: k.length > 3 ? 10 : 12,
            }}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  )
}
