export default function DashboardLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-24">
      <div className="space-y-2">
        <div className="skeleton-shimmer h-9 w-56 rounded-lg" />
        <div className="skeleton-shimmer h-4 w-44 rounded" />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2.5">
            <div className="skeleton-shimmer h-5 w-48 rounded" />
            <div className="skeleton-shimmer h-3.5 w-64 rounded" />
          </div>
          <div className="skeleton-shimmer h-10 w-36 rounded-full" />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton-shimmer h-3.5 w-16 rounded" />
              <div className="skeleton-shimmer h-7 w-12 rounded" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="skeleton-shimmer h-4 w-32 rounded" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <div className="skeleton-shimmer h-4 w-2/3 rounded" />
              <div className="skeleton-shimmer h-3.5 w-14 rounded" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
