import { X } from 'lucide-react'
import { ICON_STROKE_WIDTH } from '../constants/navigation-items'
import { useIosInstallBannerDismissed } from '../hooks/use-ios-install-banner-dismissed'
import { dismissIosInstallBanner } from '../stores/ios-install-banner-store'
import { isIosBrowser } from '../utils/is-ios-browser'
import { IosInstallSteps } from './ios-install-steps'

export function IosInstallBanner() {
  const isDismissed = useIosInstallBannerDismissed()
  if (isDismissed || !isIosBrowser()) return null
  return (
    <aside
      aria-label="Instalar no iPhone"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+68px)] z-40 rounded-xl border border-border bg-surface-secondary p-4 shadow-2xl shadow-black/30 md:inset-x-auto md:right-4 md:bottom-10 md:w-96"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-text">Instale o Cifrando na tela de início</h2>
        <button
          type="button"
          aria-label="Fechar aviso de instalação"
          onClick={dismissIosInstallBanner}
          className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-lg text-text-faint hover:bg-surface-hover"
        >
          <X size={18} strokeWidth={ICON_STROKE_WIDTH} />
        </button>
      </div>
      <IosInstallSteps />
      <p className="mt-3 text-[13px] text-text-faint">Ele abre em tela cheia, como um app, e funciona sem internet.</p>
    </aside>
  )
}
