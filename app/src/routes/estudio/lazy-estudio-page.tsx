import { Suspense, lazy } from 'react'
import { useParams } from 'react-router'

const EstudioPage = lazy(() => import('./estudio-page').then(module => ({ default: module.EstudioPage })))

export function LazyEstudioPage() {
  const { songId } = useParams()
  return (
    <Suspense fallback={null}>
      <EstudioPage key={songId} />
    </Suspense>
  )
}
