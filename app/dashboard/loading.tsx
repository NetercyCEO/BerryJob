export default function DashboardLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] flex-col gap-3.5 px-4 pb-28 pt-5 sm:gap-5 sm:px-6 sm:pt-8 md:pb-8 lg:px-8">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-6"
          >
            <div className="h-3.5 w-20 rounded bg-surface-tertiary" />
            <div className="mt-3 h-7 w-14 rounded bg-surface-tertiary" />
            <div className="mt-3 h-4 w-24 rounded bg-surface-tertiary" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6"
          >
            <div className="h-4 w-40 rounded bg-surface-tertiary" />
            <div className="mt-4 h-44 rounded-xl bg-surface-tertiary sm:mt-5 sm:h-48" />
          </div>
        ))}
      </div>
    </main>
  );
}
