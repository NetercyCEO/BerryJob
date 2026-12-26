export default function FindJobsLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-8">
      <div className="animate-pulse rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
        <div className="h-7 w-32 rounded bg-surface-tertiary" />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1.35fr_1fr_auto]">
          <div className="h-11 rounded-xl bg-surface-tertiary" />
          <div className="h-11 rounded-xl bg-surface-tertiary" />
          <div className="h-11 w-full rounded-full bg-surface-tertiary sm:w-28" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="h-8 w-32 rounded-full bg-surface-tertiary" />
          <div className="h-8 w-28 rounded-full bg-surface-tertiary" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-24 animate-pulse rounded-full bg-surface-tertiary"
          />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-border bg-surface p-4 shadow-card"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-28 rounded bg-surface-tertiary" />
              <div className="h-5 w-12 rounded-full bg-surface-tertiary" />
            </div>
            <div className="mt-2.5 h-4 w-3/4 rounded bg-surface-tertiary" />
            <div className="mt-2.5 h-3 w-1/2 rounded bg-surface-tertiary" />
          </div>
        ))}
      </div>
    </main>
  );
}
