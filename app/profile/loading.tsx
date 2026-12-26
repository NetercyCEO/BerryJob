export default function ProfileLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-3xl flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-24">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="skeleton-shimmer h-9 w-32 rounded-lg" />
          <div className="skeleton-shimmer h-3.5 w-48 rounded" />
        </div>
        <div className="skeleton-shimmer h-11 w-11 rounded-full" />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="skeleton-shimmer h-5 w-28 rounded" />
        <div className="skeleton-shimmer mt-4 h-16 w-full rounded-2xl" />
        <div className="skeleton-shimmer mt-4 h-10 w-40 rounded-full" />
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-11 rounded-xl" />
          ))}
        </div>
      </div>
    </main>
  );
}
