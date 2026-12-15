import type { DownloadPlatform } from '../_constants/download-platforms'

type DownloadCardProps = {
  platform: DownloadPlatform
}

export function DownloadCard({ platform }: DownloadCardProps) {
  const { name, requirement, actionLabel, href, installHint, Icon } = platform
  return (
    <article aria-label={name} className="flex flex-col gap-4 rounded-xl border border-border bg-surface-secondary p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-lg bg-surface-hover text-text">
          <Icon size={22} />
        </span>
        <div>
          <h3 className="text-[16px] font-semibold text-text">{name}</h3>
          <p className="text-[13px] text-text-faint">{requirement}</p>
        </div>
      </div>
      <a
        href={href}
        className="flex h-11 items-center justify-center rounded-lg bg-interactive px-4 text-[14px] font-semibold text-on-interactive hover:brightness-110"
      >
        {actionLabel}
      </a>
      <p className="text-[13px] leading-relaxed text-text-muted">{installHint}</p>
    </article>
  )
}
