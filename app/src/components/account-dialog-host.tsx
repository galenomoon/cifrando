import { useSyncExternalStore } from 'react'
import { readAccountDialogRequest, subscribeToAccountDialog } from '../stores/account-dialog-store'
import { AccountDialog } from './account-dialog'

export function AccountDialogHost() {
  const request = useSyncExternalStore(subscribeToAccountDialog, readAccountDialogRequest)
  if (!request) return null
  return <AccountDialog request={request} />
}
