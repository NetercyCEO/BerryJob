import Link from "next/link";
import { ArrowRight } from "lucide-react";

type ActivityType = "job_found" | "researched" | "applied";

export type ActivityItem = {
  id: string;
  text: string;
  time: string;
  type: ActivityType;
};

type Props = {
  items: ActivityItem[];
};

function ActivityDot({ type }: { type: ActivityType }) {
  const isAccent = type === "applied";

  return (
    <span
      className={`mt-1 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full ${
        isAccent ? "bg-accent-light" : "bg-surface-tertiary"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAccent ? "bg-accent" : "bg-text-muted"
        }`}
      />
    </span>
  );
}

export function RecentActivity({ items }: Props) {
  const visibleItems = items.slice(0, 5);

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:rounded-[22px] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold leading-5 text-text-primary sm:text-base sm:leading-6">
          Recent Activity
        </h2>
        <Link
          href="/tracker"
          className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary transition-colors hover:text-accent"
        >
          <span>View tracker</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {visibleItems.length === 0 ? (
        <p className="mt-4 text-sm text-text-muted">
          No activity yet. Start by searching Dutch roles on Find Jobs.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border-light">
          {visibleItems.map((item, idx) => (
            <li
              key={item.id}
              style={{ animationDelay: `${idx * 35}ms` }}
              className="animate-fg-fade flex items-start gap-3 py-3 first:pt-0 last:pb-0"
            >
              <ActivityDot type={item.type} />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium leading-5 text-text-primary">
                  {item.text}
                </p>
                <p className="mt-0.5 text-xs text-text-muted">{item.time}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
