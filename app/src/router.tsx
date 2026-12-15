import { createBrowserRouter } from 'react-router'
import type { RouteObject } from 'react-router'
import { AppShell } from './components/app-shell'
import { RouteErrorPage } from './components/route-error-page'
import { AjustesPage } from './routes/ajustes/ajustes-page'
import { BaixarPage } from './routes/baixar/baixar-page'
import { BibliotecaPage } from './routes/biblioteca/biblioteca-page'
import { BuscarPage } from './routes/buscar/buscar-page'
import { CifraClubPage } from './routes/cifra-club/cifra-club-page'
import { HistoricoPage } from './routes/historico/historico-page'
import { ConvitePage } from './routes/convite/convite-page'
import { ConviteMusicaPage } from './routes/convite-musica/convite-musica-page'
import { EstudioPage } from './routes/estudio/estudio-page'
import { MusicaPage } from './routes/musica/musica-page'
import { PalcoPage } from './routes/palco/palco-page'
import { LetraPage } from './routes/letra/letra-page'
import { OldAudienceLinkRedirect } from './routes/letra/old-audience-link-redirect'
import { PerfilPage } from './routes/perfil/perfil-page'
import { PublicaPage } from './routes/publica/publica-page'
import { RepertorioMusicaPage } from './routes/repertorio-musica/repertorio-musica-page'
import { RepertorioPage } from './routes/repertorio/repertorio-page'
import { RepertoriosPage } from './routes/repertorios/repertorios-page'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <BibliotecaPage /> },
      { path: 'repertorios', element: <RepertoriosPage /> },
      { path: 'repertorios/:setlistId', element: <RepertorioPage /> },
      { path: 'repertorios/:setlistId/musica/:itemId', element: <RepertorioMusicaPage /> },
      { path: 'buscar', element: <BuscarPage /> },
      { path: 'historico', element: <HistoricoPage /> },
      { path: 'ajustes', element: <AjustesPage /> },
      { path: 'musica/:songId', element: <MusicaPage /> },
      { path: 'cifra-club/:artistSlug/:songSlug', element: <CifraClubPage /> },
      { path: 'estudio/:songId', element: <EstudioPage /> },
      { path: 'p/:songId', element: <PublicaPage /> },
      { path: 'u/:username', element: <PerfilPage /> },
      { path: 'convite/:token', element: <ConvitePage /> },
      { path: 'convite-musica/:token', element: <ConviteMusicaPage /> },
    ],
  },
  { path: '/palco/:setlistId/:itemIndex', element: <PalcoPage /> },
  { path: '/letra/:token', element: <LetraPage /> },
  { path: '/plateia/:token', element: <OldAudienceLinkRedirect /> },
  { path: '/baixar', element: <BaixarPage /> },
  { path: '*', element: <RouteErrorPage /> },
]

export function createAppRouter() {
  return createBrowserRouter(routes)
}
