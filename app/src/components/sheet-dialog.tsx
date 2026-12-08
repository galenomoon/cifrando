import { useEffect } from 'react'
import type { ReactNode } from 'react'

type SheetDialogProps = {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}

export function SheetDialog({ title, description, onClose, children }: SheetDialogProps) {
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 md:items-start md:pt-[12vh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={event => event.stopPropagation()}
        className="max-h-[88%] w-full overflow-y-auto rounded-t-2xl border-t border-border bg-surface px-5 pt-2.5 pb-[calc(24px+env(safe-area-inset-bottom))] md:w-[440px] md:rounded-xl md:border md:px-6 md:pt-5 md:pb-5 md:shadow-2xl"
      >
        <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-surface-active md:hidden" />
        <h2 className="text-[19px] font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-1 mb-4 text-sm leading-normal text-text-muted">{description}</p>}
        {children}
      </div>
    </div>
  )
}
