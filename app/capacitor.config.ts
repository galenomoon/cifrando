import type { CapacitorConfig } from '@capacitor/cli'

const BACKGROUND_COLOR = '#1e1e1e'

const config: CapacitorConfig = {
  appId: 'com.guilhermegaleno.cifrando',
  appName: 'Cifrando',
  webDir: 'dist',
  backgroundColor: BACKGROUND_COLOR,
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: BACKGROUND_COLOR,
      showSpinner: false,
    },
  },
}

export default config
