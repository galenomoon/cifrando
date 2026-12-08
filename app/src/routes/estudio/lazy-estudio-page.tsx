import { Suspense, lazy } from 'react'

const EstudioPage = lazy(() => import('./estudio-page').then(module => ({ default: module.EstudioPage })))

export function LazyEstudioPage() {
  return (
    <Suspense fallback={null}>
      <EstudioPage />
    </Suspense>
  )
}
