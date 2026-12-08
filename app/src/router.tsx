import { createBrowserRouter } from 'react-router'
import type { RouteObject } from 'react-router'
import { AppShell } from './components/app-shell'
import { BibliotecaPage } from './routes/biblioteca/biblioteca-page'
import { BuscarPage } from './routes/buscar/buscar-page'
import { RepertoriosPage } from './routes/repertorios/repertorios-page'

export const APP_BASENAME = '/v2'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <BibliotecaPage /> },
      { path: 'repertorios', element: <RepertoriosPage /> },
      { path: 'buscar', element: <BuscarPage /> },
    ],
  },
]

export function createAppRouter() {
  return createBrowserRouter(routes, { basename: APP_BASENAME })
}
