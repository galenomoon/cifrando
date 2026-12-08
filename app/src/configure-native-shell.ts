import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'

const STATUS_BAR_COLOR = '#262626'

if (Capacitor.isNativePlatform()) {
  StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined)
  StatusBar.setBackgroundColor({ color: STATUS_BAR_COLOR }).catch(() => undefined)
}
