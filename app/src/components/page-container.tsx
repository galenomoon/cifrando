import type { ReactNode } from 'react'

type PageContainerProps = {
  children: ReactNode
}

export function PageContainer({ children }: PageContainerProps) {
  return <div className="mx-auto w-full max-w-4xl px-4 pb-12 md:px-10">{children}</div>
}
