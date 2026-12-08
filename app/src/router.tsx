import { createBrowserRouter } from 'react-router'
import type { RouteObject } from 'react-router'
import { AppShell } from './components/app-shell'
import { BibliotecaPage } from './routes/biblioteca/biblioteca-page'
import { BuscarPage } from './routes/buscar/buscar-page'
import { CifraClubPage } from './routes/cifra-club/cifra-club-page'
import { MusicaPage } from './routes/musica/musica-page'
import { RepertoriosPage } from './routes/repertorios/repertorios-page'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <BibliotecaPage /> },
      { path: 'repertorios', element: <RepertoriosPage /> },
      { path: 'buscar', element: <BuscarPage /> },
      { path: 'musica/:songId', element: <MusicaPage /> },
      { path: 'cifra-club/:artistSlug/:songSlug', element: <CifraClubPage /> },
    ],
  },
]

export function createAppRouter() {
  return createBrowserRouter(routes)
}
