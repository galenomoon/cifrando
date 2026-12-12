import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { createAppRouter } from './router'
import { listenToMidiSync } from './services/listen-to-midi-sync'
import { startSyncLoop } from './sync/sync-scheduler'
import './configure-native-shell'
import './register-service-worker'
import './styles/theme.css'

startSyncLoop()
listenToMidiSync()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={createAppRouter()} />
  </StrictMode>,
)
