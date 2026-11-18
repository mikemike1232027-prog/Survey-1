export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted" role="status">
      <span className="size-4 animate-spin rounded-full border-2 border-blush-200 border-t-wine-600" />
      {label}
    </div>
  )
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-wine-500/20 bg-blush-50 px-4 py-3 text-sm text-wine-800">
      {message}
    </div>
  )
}
