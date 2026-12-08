import type { ReactNode } from 'react'

type PageContainerProps = {
  children: ReactNode
  isWide?: boolean
}

export function PageContainer({ children, isWide = false }: PageContainerProps) {
  const widthClassName = isWide ? 'max-w-6xl' : 'max-w-4xl'
  return <div className={`mx-auto w-full px-4 pb-12 md:px-10 ${widthClassName}`}>{children}</div>
}
