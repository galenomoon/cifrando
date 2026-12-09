import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { handleSystemBack } from './utils/handle-system-back'

const STATUS_BAR_COLOR = '#262626'

function minimizeApp() {
  App.minimizeApp().catch(() => undefined)
}

if (Capacitor.isNativePlatform()) {
  StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined)
  StatusBar.setBackgroundColor({ color: STATUS_BAR_COLOR }).catch(() => undefined)
  App.addListener('backButton', ({ canGoBack }) => handleSystemBack(canGoBack, minimizeApp)).catch(() => undefined)
}
