import { OfflineError } from '../services/offline-error'
import { SharingRequestError } from '../services/sharing-request-error'
import { showToast } from '../stores/toast-store'
import { requestSync } from '../sync/sync-scheduler'

export async function runSharingAction(action: () => Promise<unknown>, successMessage: string) {
  try {
    await action()
    showToast(successMessage)
    requestSync(0)
    return true
  } catch (error) {
    if (error instanceof OfflineError) showToast('Sem conexão: compartilhar precisa de internet')
    if (error instanceof SharingRequestError) showToast(error.message)
    return false
  }
}
