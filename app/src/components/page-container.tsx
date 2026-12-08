import type { ReactNode } from 'react'

type PageContainerProps = {
  children: ReactNode
  isWide?: boolean
  hasBottomSpace?: boolean
}

export function PageContainer({ children, isWide = false, hasBottomSpace = true }: PageContainerProps) {
  const widthClassName = isWide ? 'max-w-6xl' : 'max-w-4xl'
  const bottomSpaceClassName = hasBottomSpace ? 'pb-12' : ''
  return <div className={`mx-auto w-full px-4 md:px-10 ${widthClassName} ${bottomSpaceClassName}`}>{children}</div>
}
