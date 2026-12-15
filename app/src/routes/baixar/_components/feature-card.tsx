import { ICON_STROKE_WIDTH } from '../../../constants/navigation-items'
import type { AppFeature } from '../_constants/app-features'

type FeatureCardProps = {
  feature: AppFeature
}

export function FeatureCard({ feature }: FeatureCardProps) {
  const { title, description, Icon } = feature
  return (
    <li className="flex gap-4 rounded-xl p-4 hover:bg-surface-secondary">
      <Icon size={18} strokeWidth={ICON_STROKE_WIDTH} className="mt-0.5 shrink-0 text-accent" aria-hidden />
      <div>
        <h3 className="text-[15px] font-semibold text-text">{title}</h3>
        <p className="mt-1 text-[14px] leading-relaxed text-text-muted">{description}</p>
      </div>
    </li>
  )
}
