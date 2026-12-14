import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { handleSystemBack } from './utils/handle-system-back'

function minimizeApp() {
  App.minimizeApp().catch(() => undefined)
}

if (Capacitor.isNativePlatform()) {
  App.addListener('backButton', ({ canGoBack }) => handleSystemBack(canGoBack, minimizeApp)).catch(() => undefined)
}
