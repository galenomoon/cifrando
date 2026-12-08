type EmptyStateProps = {
  title: string
  description: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="px-3 py-10 text-center leading-relaxed text-text-faint">
      <p className="mb-1 text-base font-medium text-text">{title}</p>
      <p className="mx-auto max-w-sm text-sm">{description}</p>
    </div>
  )
}
