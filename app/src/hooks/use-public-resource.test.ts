import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { OfflineError } from '../services/offline-error'
import { usePublicResource } from './use-public-resource'

function renderResource(fetchResource: (key: string) => Promise<string | null>, key = 'ana') {
  return renderHook(({ resourceKey }) => usePublicResource(resourceKey, fetchResource), { initialProps: { resourceKey: key } })
}

describe('usePublicResource', () => {
  it('carrega e entrega o recurso', async () => {
    const { result } = renderResource(async key => `perfil de ${key}`)
    expect(result.current).toEqual({ status: 'loading' })
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', resource: 'perfil de ana' }))
  })

  it('diz que não existe quando o servidor não acha', async () => {
    const { result } = renderResource(async () => null)
    await waitFor(() => expect(result.current).toEqual({ status: 'missing' }))
  })

  it('separa falta de conexão de erro do servidor', async () => {
    const offline = renderResource(() => Promise.reject(new OfflineError()))
    await waitFor(() => expect(offline.result.current).toEqual({ status: 'offline' }))
    const failed = renderResource(() => Promise.reject(new Error('500')))
    await waitFor(() => expect(failed.result.current).toEqual({ status: 'error' }))
  })

  it('volta a carregar ao trocar de chave e ignora a resposta da chave antiga', async () => {
    const pending: Record<string, (value: string) => void> = {}
    const fetchResource = vi.fn((key: string) => new Promise<string>(resolve => (pending[key] = resolve)))
    const { result, rerender } = renderResource(fetchResource)
    rerender({ resourceKey: 'bruno' })
    pending.ana('perfil da ana')
    pending.bruno('perfil do bruno')
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', resource: 'perfil do bruno' }))
  })

  it('ignora a falha de uma chave que já foi trocada', async () => {
    const rejecters: Record<string, (error: Error) => void> = {}
    const fetchResource = vi.fn((key: string) => new Promise<string>((resolve, reject) => {
      rejecters[key] = reject
      if (key === 'bruno') resolve('perfil do bruno')
    }))
    const { result, rerender } = renderResource(fetchResource)
    rerender({ resourceKey: 'bruno' })
    rejecters.ana(new Error('500'))
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', resource: 'perfil do bruno' }))
  })
})
