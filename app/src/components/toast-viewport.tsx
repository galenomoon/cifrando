import { Check } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { readCurrentToast, subscribeToToasts } from '../stores/toast-store'

export function ToastViewport() {
  const toast = useSyncExternalStore(subscribeToToasts, readCurrentToast)
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-11">
      {toast && (
        <div key={toast.id} className="flex max-w-full items-center gap-2 truncate rounded-xl bg-text px-4 py-2.5 text-[13.5px] font-medium text-surface shadow-xl">
          <Check size={15} strokeWidth={ICON_STROKE_WIDTH} />
          {toast.message}
        </div>
      )}
    </div>
  )
}
