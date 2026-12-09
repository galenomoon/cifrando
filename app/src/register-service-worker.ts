import { Capacitor } from '@capacitor/core'
import { registerSW } from 'virtual:pwa-register'
import { isDesktopShell } from './utils/is-desktop-shell'

if (!Capacitor.isNativePlatform() && !isDesktopShell()) registerSW({ immediate: true })
