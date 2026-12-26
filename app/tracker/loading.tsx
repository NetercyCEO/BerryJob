export default function TrackerLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-24 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="skeleton-shimmer h-9 w-36 rounded-lg" />
        <div className="skeleton-shimmer h-9 w-28 rounded-full" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton-shimmer h-9 w-20 rounded-full" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="skeleton-shimmer h-8 w-8 rounded-xl" />
                <div className="skeleton-shimmer h-3.5 w-24 rounded" />
              </div>
              <div className="skeleton-shimmer h-8 w-8 rounded-full" />
            </div>
            <div className="skeleton-shimmer mt-3 h-4 w-3/4 rounded" />
            <div className="skeleton-shimmer mt-3 h-8 w-28 rounded-full" />
          </div>
        ))}
      </div>
    </main>
  );
}
