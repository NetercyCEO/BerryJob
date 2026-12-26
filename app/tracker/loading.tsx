export default function TrackerLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-8 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <div className="h-6 w-44 animate-pulse rounded bg-surface-tertiary" />
        <div className="h-9 w-28 animate-pulse rounded-full bg-surface-tertiary" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-20 animate-pulse rounded-full bg-surface-tertiary"
          />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-28 rounded bg-surface-tertiary" />
              <div className="h-3.5 w-10 rounded bg-surface-tertiary" />
            </div>
            <div className="mt-2 h-4 w-3/4 rounded bg-surface-tertiary" />
            <div className="mt-3 h-8 w-full rounded-xl bg-surface-tertiary" />
          </div>
        ))}
      </div>
    </main>
  );
}
