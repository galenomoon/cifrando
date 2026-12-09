import { useEffect, useState } from 'react'
import { describeRequestFailure } from '../utils/describe-request-failure'

export type PublicResourceState<Resource> =
  | { status: 'loading' }
  | { status: 'ready'; resource: Resource }
  | { status: 'missing' }
  | { status: 'offline' }
  | { status: 'error' }

type SettledResource<Resource> = {
  key: string
  state: PublicResourceState<Resource>
}

export function usePublicResource<Resource>(key: string, fetchResource: (key: string) => Promise<Resource | null>): PublicResourceState<Resource> {
  const [settled, setSettled] = useState<SettledResource<Resource> | null>(null)

  useEffect(() => {
    let isCurrent = true
    fetchResource(key)
      .then(resource => {
        if (isCurrent) setSettled({ key, state: resource ? { status: 'ready', resource } : { status: 'missing' } })
      })
      .catch((error: unknown) => {
        if (isCurrent) setSettled({ key, state: { status: describeRequestFailure(error) === 'offline' ? 'offline' : 'error' } })
      })
    return () => {
      isCurrent = false
    }
  }, [key, fetchResource])

  if (settled?.key !== key) return { status: 'loading' }
  return settled.state
}
