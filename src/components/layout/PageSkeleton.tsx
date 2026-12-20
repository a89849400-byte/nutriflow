import { Skeleton } from '@/components/ui/controls'

/** Loading placeholder shown while lazily-loaded routes download. */
export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-32 sm:px-8" role="status" aria-label="Loading">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-4 h-10 w-2/3 max-w-md" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-[var(--radius-glass)]" />
        ))}
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-[var(--radius-glass)] lg:col-span-2" />
        <Skeleton className="h-80 rounded-[var(--radius-glass)]" />
      </div>
    </div>
  )
}
