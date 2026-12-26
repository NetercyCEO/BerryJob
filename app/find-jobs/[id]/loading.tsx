export default function JobDetailsLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-24">
      <div className="flex items-center justify-between gap-3">
        <div className="skeleton-shimmer h-9 w-24 rounded-full" />
        <div className="skeleton-shimmer h-9 w-9 rounded-full" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="skeleton-shimmer h-12 w-12 rounded-xl" />
              <div className="flex-1 space-y-2.5">
                <div className="skeleton-shimmer h-7 w-3/4 rounded-lg" />
                <div className="skeleton-shimmer h-4 w-1/2 rounded" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <div className="skeleton-shimmer h-6 w-20 rounded-full" />
              <div className="skeleton-shimmer h-6 w-24 rounded-full" />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
            <div className="skeleton-shimmer h-4 w-32 rounded" />
            <div className="mt-4 space-y-2.5">
              <div className="skeleton-shimmer h-3.5 w-full rounded" />
              <div className="skeleton-shimmer h-3.5 w-11/12 rounded" />
              <div className="skeleton-shimmer h-3.5 w-2/3 rounded" />
            </div>
          </div>
        </div>

        <div className="hidden rounded-2xl border border-border bg-surface p-5 shadow-card lg:block">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer h-13 w-13 rounded-full" />
            <div className="space-y-2">
              <div className="skeleton-shimmer h-4 w-24 rounded" />
              <div className="skeleton-shimmer h-3.5 w-32 rounded" />
            </div>
          </div>
          <div className="skeleton-shimmer mt-5 h-11 w-full rounded-full" />
          <div className="mt-4 flex flex-wrap gap-2">
            <div className="skeleton-shimmer h-8 w-20 rounded-full" />
            <div className="skeleton-shimmer h-8 w-20 rounded-full" />
          </div>
        </div>
      </div>
    </main>
  );
}
