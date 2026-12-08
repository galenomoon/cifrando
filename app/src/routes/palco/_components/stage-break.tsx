type StageBreakProps = {
  label: string
}

export function StageBreak({ label }: StageBreakProps) {
  return (
    <div className="grid h-full place-items-center text-center">
      <div>
        <strong className="block text-[44px] font-bold tracking-tight text-stage-text">{label}</strong>
        <span className="text-[15px] text-stage-muted">toque ou ▸ para seguir</span>
      </div>
    </div>
  )
}
