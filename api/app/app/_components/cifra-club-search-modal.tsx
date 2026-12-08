'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { toast } from 'sonner'
import { FiX } from 'react-icons/fi'

type SearchDoc = {
  txt: string
  art: string
  dns: string
  url: string
  imgm: string
}

type SearchStatus = 'idle' | 'loading' | 'success' | 'error'
type ImportingState = string | null

type Props = {
  onClose: () => void
}

export function CifraClubSearchModal({ onClose }: Props) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [docs, setDocs] = useState<SearchDoc[]>([])
  const [searchStatus, setSearchStatus] = useState<SearchStatus>('idle')
  const [importingUrl, setImportingUrl] = useState<ImportingState>(null)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!query.trim()) {
      setDocs([])
      setSearchStatus('idle')
      return
    }

    if (abortRef.current) abortRef.current.abort()
    abortRef.current = new AbortController()
    const signal = abortRef.current.signal

    debounceRef.current = setTimeout(async () => {
      setSearchStatus('loading')
      try {
        const response = await fetch(
          `/api/search/cifra-club?q=${encodeURIComponent(query.trim())}`,
          { signal }
        )
        const data = await response.json()
        setDocs(data.docs ?? [])
        setSearchStatus('success')
      } catch (error) {
        if ((error as Error).name === 'AbortError') return
        setSearchStatus('error')
      }
    }, 300)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort()
    }
  }, [])

  async function handleSelectDoc(doc: SearchDoc) {
    const cifraUrl = `https://www.cifraclub.com.br/${doc.dns}/${doc.url}/`
    setImportingUrl(cifraUrl)

    try {
      const response = await fetch(`/api/import/cifra-club?url=${encodeURIComponent(cifraUrl)}`)

      if (!response.ok) {
        toast.error('Não foi possível importar essa cifra.')
        setImportingUrl(null)
        return
      }

      const imported = await response.json()
      sessionStorage.setItem('cifraclub_import', JSON.stringify(imported))
      router.push('/app/new?from=cifraclub')
    } catch {
      toast.error('Não foi possível importar essa cifra.')
      setImportingUrl(null)
    }
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center pt-20 px-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-md rounded-3xl overflow-hidden"
        style={{ backgroundColor: '#1e1e1e' }}
      >
        <div className="flex items-center gap-3 px-4 pt-4 pb-2">
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Pesquisar músicas..."
            className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#585757] py-2"
          />
          <button onClick={onClose} aria-label="Fechar" className="text-[#585757] active:opacity-60">
            <FiX size={20} />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto pb-2">
          {searchStatus === 'loading' && (
            <div className="flex justify-center py-8">
              <div className="w-5 h-5 border-2 border-[#2DDBFE] border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {searchStatus === 'error' && (
            <p className="text-center text-sm py-8" style={{ color: '#585757' }}>
              Erro ao buscar. Tente novamente.
            </p>
          )}

          {searchStatus === 'success' && docs.length === 0 && (
            <p className="text-center text-sm py-8" style={{ color: '#585757' }}>
              Nenhuma música encontrada.
            </p>
          )}

          {docs.map((doc) => {
            const cifraUrl = `https://www.cifraclub.com.br/${doc.dns}/${doc.url}/`
            const isImporting = importingUrl === cifraUrl

            return (
              <button
                key={cifraUrl}
                disabled={importingUrl !== null}
                onClick={() => handleSelectDoc(doc)}
                className="w-full flex items-center gap-3 px-4 py-3 transition-colors active:opacity-60 disabled:opacity-40"
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#2a2a2a]">
                  {doc.imgm && (
                    <Image
                      src={doc.imgm}
                      alt={doc.art}
                      width={40}
                      height={40}
                      className="object-cover w-full h-full"
                      unoptimized
                    />
                  )}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium text-white truncate">{doc.txt}</p>
                  <p className="text-xs truncate" style={{ color: '#585757' }}>{doc.art}</p>
                </div>
                {isImporting && (
                  <div className="w-4 h-4 border-2 border-[#2DDBFE] border-t-transparent rounded-full animate-spin shrink-0" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
