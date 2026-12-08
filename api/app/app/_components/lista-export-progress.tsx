'use client'

import { useEffect, useRef, useState } from 'react'
import { downloadListPDF } from '@/lib/pdf/export-pdf'
import type { CifraPDFData } from '@/lib/pdf/cifra-document'

type Props = {
  listaId: string
  listName: string
  columns: 1 | 2
  onClose: () => void
}

export function ListaExportProgress({ listaId, listName, columns, onClose }: Props) {
  const [progress, setProgress] = useState(0)
  const [statusText, setStatusText] = useState('Preparando…')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    async function runExport() {
      try {
        setProgress(0)
        setStatusText('Preparando…')

        await new Promise<void>(resolve => setTimeout(resolve, 300))
        setProgress(10)
        setStatusText('Gerando cifras…')

        intervalRef.current = setInterval(() => {
          setProgress(prev => {
            if (prev >= 90) {
              if (intervalRef.current) clearInterval(intervalRef.current)
              return 90
            }
            return prev + 2
          })
        }, 100)

        const res = await fetch(`/api/listas/${listaId}`)
        const data = await res.json()
        const cifras: CifraPDFData[] = data.lista.items.map(
          (item: { cifra: CifraPDFData }) => item.cifra,
        )

        if (intervalRef.current) clearInterval(intervalRef.current)
        setProgress(90)
        setStatusText('Finalizando…')

        await downloadListPDF({ cifras, listName, columns })
        setProgress(100)
      } catch {
        // swallow — just close
      } finally {
        onClose()
      }
    }

    runExport()

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [listaId, listName, columns, onClose])

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
    >
      <div
        className="w-full max-w-sm mx-6 px-6 py-8 rounded-3xl flex flex-col items-center gap-4"
        style={{ backgroundColor: '#242424' }}
      >
        <p className="text-base font-bold text-white text-center">{listName}</p>
        <p className="text-sm text-center" style={{ color: '#585757' }}>
          Exportando PDF
        </p>

        <div className="w-full flex flex-col gap-2">
          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: '#2A2A2A' }}
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{ width: `${progress}%`, backgroundColor: '#2DDBFE' }}
            />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs" style={{ color: '#585757' }}>
              {statusText}
            </p>
            <p className="text-xs font-bold" style={{ color: '#585757' }}>
              {progress}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
