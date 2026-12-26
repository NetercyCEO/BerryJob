export default function ProfileLoading() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-3xl flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-8">
      <div className="animate-pulse rounded-2xl border border-border bg-surface p-4 shadow-card">
        <div className="h-3.5 w-32 rounded bg-surface-tertiary" />
        <div className="mt-3 h-2 w-full rounded-full bg-surface-tertiary" />
      </div>

      <div className="animate-pulse rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="h-5 w-28 rounded bg-surface-tertiary" />
        <div className="mt-4 h-24 w-full rounded-xl bg-surface-tertiary" />
      </div>

      <div className="animate-pulse rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="h-5 w-36 rounded bg-surface-tertiary" />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 rounded-xl bg-surface-tertiary" />
          ))}
        </div>
      </div>
    </main>
  );
}
