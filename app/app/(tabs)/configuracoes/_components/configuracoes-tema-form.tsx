'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { FormButton } from '@/components/form-button'

interface Props {
  initialTheme: 'dark' | 'light'
}

export function ConfiguracoesTemaForm({ initialTheme }: Props) {
  const [theme, setTheme] = useState<'dark' | 'light'>(initialTheme)
  const [isSaving, setIsSaving] = useState(false)

  const handleSelect = async (selected: 'dark' | 'light') => {
    if (selected === theme) return
    setTheme(selected)
    setIsSaving(true)
    try {
      const res = await fetch('/api/user/theme', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewerTheme: selected }),
      })
      if (!res.ok) {
        const body = await res.json()
        toast.error(body.error ?? 'Erro ao salvar tema')
        setTheme(initialTheme)
        return
      }
      toast.success('Tema padrão atualizado')
    } catch {
      toast.error('Erro de conexão. Tente novamente.')
      setTheme(initialTheme)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section>
      <h3 className="text-xs font-bold tracking-widest uppercase mb-6" style={{ color: '#2DDBFE' }}>
        Tema padrão das cifras
      </h3>
      <div className="flex gap-3">
        <FormButton
          variant={theme === 'dark' ? 'primary' : 'secondary'}
          disabled={isSaving}
          onClick={() => handleSelect('dark')}
        >
          Escuro
        </FormButton>
        <FormButton
          variant={theme === 'light' ? 'primary' : 'secondary'}
          disabled={isSaving}
          onClick={() => handleSelect('light')}
        >
          Claro
        </FormButton>
      </div>
      <p className="mt-3 text-xs font-mono" style={{ color: '#3a3f52' }}>
        Ao abrir uma cifra ela começa neste tema. Você pode alternar dentro da cifra, mas isso não é salvo.
      </p>
    </section>
  )
}
