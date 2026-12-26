export default function FindJobsLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-24">
      <div className="skeleton-shimmer h-9 w-36 rounded-lg" />

      <div className="rounded-full border border-border bg-surface p-2 shadow-card">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.35fr_1fr_auto]">
          <div className="skeleton-shimmer h-10 rounded-full" />
          <div className="skeleton-shimmer hidden h-10 rounded-full sm:block" />
          <div className="skeleton-shimmer hidden h-10 w-28 rounded-full sm:block" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton-shimmer h-9 w-28 rounded-full" />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="skeleton-shimmer h-10 w-10 rounded-xl" />
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-48 rounded" />
                  <div className="skeleton-shimmer h-3.5 w-32 rounded" />
                </div>
              </div>
              <div className="skeleton-shimmer h-9 w-9 rounded-full" />
            </div>
            <div className="mt-3 flex gap-2">
              <div className="skeleton-shimmer h-5 w-16 rounded-full" />
              <div className="skeleton-shimmer h-5 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
