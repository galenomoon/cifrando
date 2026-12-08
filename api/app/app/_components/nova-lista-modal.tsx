'use client'

import { useState } from 'react'

type Props = {
  onClose: () => void
  onCreate: (name: string) => void
}

export function NovaListaModal({ onClose, onCreate }: Props) {
  const [name, setName] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    onCreate(name.trim())
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div
        className="w-full max-w-sm rounded-3xl p-6"
        style={{ backgroundColor: '#242424' }}
      >
        <h2 className="text-base font-bold text-white mb-4">Nova lista</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Nome da lista"
            className="w-full px-4 py-3 rounded-2xl text-sm text-white outline-none placeholder:text-[#585757]"
            style={{ backgroundColor: '#2A2A2A' }}
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl text-sm font-bold active:scale-95 touch-manipulation"
              style={{ backgroundColor: '#2A2A2A', color: '#585757' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-2xl text-sm font-bold active:scale-95 touch-manipulation"
              style={{ backgroundColor: '#2DDBFE', color: '#111' }}
            >
              Criar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
