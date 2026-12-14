import { readSession } from '../database/meta-repository'
import { openAccountDialog } from '../stores/account-dialog-store'
import type { AccountMode } from '../stores/account-dialog-store'
import type { AccountSession } from './account-session'

export async function requireAccount(reason: string, continueWithAccount: (session: AccountSession) => void, initialMode: AccountMode = 'sign-in') {
  const session = await readSession()
  if (session) return continueWithAccount(session)
  openAccountDialog(
    reason,
    async () => {
      const newSession = await readSession()
      if (newSession) continueWithAccount(newSession)
    },
    initialMode,
  )
}
