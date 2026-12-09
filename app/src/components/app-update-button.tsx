import { canUpdateInsideApp } from '../services/app-update/check-for-app-update'
import { AppUpdateControls } from './app-update-controls'

export function AppUpdateButton() {
  if (!canUpdateInsideApp()) return null
  return <AppUpdateControls />
}
