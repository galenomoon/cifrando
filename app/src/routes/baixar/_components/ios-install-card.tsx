import { FaApple } from 'react-icons/fa'
import { IosInstallSteps } from '../../../components/ios-install-steps'

export function IosInstallCard() {
  return (
    <article id="iphone" aria-label="iPhone e iPad" className="flex scroll-mt-8 flex-col gap-4 rounded-xl border border-border bg-surface-secondary p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-lg bg-surface-hover text-text">
          <FaApple size={22} />
        </span>
        <div>
          <h3 className="text-[16px] font-semibold text-text">iPhone e iPad</h3>
          <p className="text-[13px] text-text-faint">Pelo Safari, sem App Store</p>
        </div>
      </div>
      <IosInstallSteps />
    </article>
  )
}
