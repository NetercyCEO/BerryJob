import { TrendingUp } from "lucide-react";

type Props = {
  totalJobs: number;
  avgMatchRate: number;
  companiesResearched: number;
  jobsThisWeek: number;
};

export function StatsBar({
  totalJobs,
  avgMatchRate,
  companiesResearched,
  jobsThisWeek,
}: Props) {
  const stats = [
    {
      label: "Total Jobs Found",
      value: String(totalJobs),
      badge: "Netherlands NL",
    },
    {
      label: "Avg. Match Rate",
      value: `${avgMatchRate}%`,
      badge: "All saved roles",
    },
    {
      label: "Companies Researched",
      value: String(companiesResearched),
      badge: "Dossiers saved",
    },
    {
      label: "Jobs This Week",
      value: String(jobsThisWeek),
      badge: "Last 7 days",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-6"
        >
          <p className="truncate text-[11px] font-medium text-text-secondary sm:text-sm">
            {stat.label}
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums leading-7 text-text-primary sm:mt-2 sm:text-3xl sm:leading-9">
            {stat.value}
          </p>
          <div className="mt-1.5 inline-flex max-w-full items-center gap-1 rounded-full bg-success-lightest px-2 py-0.5 text-[10px] font-medium text-success-darker sm:mt-2 sm:gap-1.5 sm:text-xs">
            <TrendingUp className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{stat.badge}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
