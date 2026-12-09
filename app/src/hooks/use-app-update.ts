import { Capacitor } from '@capacitor/core'
import { useEffect, useState } from 'react'
import type { AppUpdate } from '../services/app-update/app-update'
import { checkForAppUpdate } from '../services/app-update/check-for-app-update'
import { describeActionError } from '../utils/describe-action-error'

export type AppUpdateState =
  | { status: 'checking' }
  | { status: 'up-to-date' }
  | { status: 'available'; update: AppUpdate }
  | { status: 'installing'; version: string; progress: number | null }
  | { status: 'waiting-for-installer'; version: string }
  | { status: 'failed'; message: string }

const OFFLINE_MESSAGE = 'Sem conexão: conecte-se para procurar e baixar atualizações'

async function readUpdateCheckState(): Promise<AppUpdateState> {
  try {
    const update = await checkForAppUpdate()
    return update ? { status: 'available', update } : { status: 'up-to-date' }
  } catch (error) {
    return { status: 'failed', message: describeActionError(error, OFFLINE_MESSAGE) }
  }
}

export function useAppUpdate() {
  const [state, setState] = useState<AppUpdateState>({ status: 'checking' })

  useEffect(() => {
    let isCurrent = true
    readUpdateCheckState().then(nextState => {
      if (isCurrent) setState(nextState)
    })
    return () => {
      isCurrent = false
    }
  }, [])

  function searchForUpdate() {
    setState({ status: 'checking' })
    readUpdateCheckState().then(setState)
  }

  async function installUpdate(update: AppUpdate) {
    setState({ status: 'installing', version: update.version, progress: 0 })
    try {
      await update.install(progress => setState({ status: 'installing', version: update.version, progress }))
      if (Capacitor.isNativePlatform()) setState({ status: 'waiting-for-installer', version: update.version })
    } catch (error) {
      setState({ status: 'failed', message: describeActionError(error, OFFLINE_MESSAGE) })
    }
  }

  return { state, searchForUpdate, installUpdate }
}
