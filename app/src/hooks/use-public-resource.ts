import { useEffect, useState } from 'react'
import { AccountRequiredError } from '../services/account-required-error'
import { describeRequestFailure } from '../utils/describe-request-failure'

export type PublicResourceState<Resource> =
  | { status: 'loading' }
  | { status: 'ready'; resource: Resource }
  | { status: 'missing' }
  | { status: 'needs-account' }
  | { status: 'offline' }
  | { status: 'error' }

type SettledResource<Resource> = {
  key: string
  state: PublicResourceState<Resource>
}

function describeResourceFailure<Resource>(error: unknown): PublicResourceState<Resource> {
  if (error instanceof AccountRequiredError) return { status: 'needs-account' }
  return { status: describeRequestFailure(error) === 'offline' ? 'offline' : 'error' }
}

export function usePublicResource<Resource>(key: string, fetchResource: (key: string) => Promise<Resource | null>, viewerId = ''): PublicResourceState<Resource> {
  const [settled, setSettled] = useState<SettledResource<Resource> | null>(null)

  useEffect(() => {
    let isCurrent = true
    fetchResource(key)
      .then(resource => {
        if (isCurrent) setSettled({ key, state: resource ? { status: 'ready', resource } : { status: 'missing' } })
      })
      .catch((error: unknown) => {
        if (isCurrent) setSettled({ key, state: describeResourceFailure(error) })
      })
    return () => {
      isCurrent = false
    }
  }, [key, viewerId, fetchResource])

  if (settled?.key !== key) return { status: 'loading' }
  return settled.state
}
