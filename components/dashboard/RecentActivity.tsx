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
  const outerBg =
    type === "job_found"
      ? "var(--color-success-light)"
      : type === "researched"
        ? "var(--color-info-light)"
        : "var(--color-accent-light)";
  const innerBg =
    type === "job_found"
      ? "var(--color-success-alt)"
      : type === "researched"
        ? "var(--color-info)"
        : "var(--color-accent)";

  return (
    <span
      className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full"
      style={{ background: outerBg }}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ background: innerBg }}
      />
    </span>
  );
}

export function RecentActivity({ items }: Props) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <h2 className="text-base font-semibold leading-6 text-text-primary">
        Recent Activity
      </h2>
      {items.length === 0 ? (
        <p className="mt-5 text-sm text-text-muted">
          No activity yet. Start by searching Netherlands roles on Find Jobs.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-3">
              <ActivityDot type={item.type} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-5 text-text-primary">
                  {item.text}
                </p>
                <p className="text-xs text-text-muted">{item.time}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
