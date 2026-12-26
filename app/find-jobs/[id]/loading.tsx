export default function JobDetailsLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[820px] flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-8 lg:px-0">
      <div className="flex items-center justify-between gap-3">
        <div className="h-9 w-28 animate-pulse rounded-full bg-surface-tertiary" />
        <div className="h-9 w-32 animate-pulse rounded-full bg-surface-tertiary" />
      </div>

      <div className="animate-pulse rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="h-6 w-3/4 rounded bg-surface-tertiary" />
        <div className="mt-3 h-4 w-1/2 rounded bg-surface-tertiary" />
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="h-6 w-16 rounded-full bg-surface-tertiary" />
          <div className="h-6 w-20 rounded-full bg-surface-tertiary" />
        </div>
      </div>

      <div className="animate-pulse rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="h-4 w-32 rounded bg-surface-tertiary" />
        <div className="mt-4 space-y-2.5">
          <div className="h-3.5 w-full rounded bg-surface-tertiary" />
          <div className="h-3.5 w-11/12 rounded bg-surface-tertiary" />
          <div className="h-3.5 w-2/3 rounded bg-surface-tertiary" />
        </div>
      </div>
    </main>
  );
}
