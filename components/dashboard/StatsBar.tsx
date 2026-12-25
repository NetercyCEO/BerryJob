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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-border bg-surface p-6 shadow-card"
        >
          <p className="text-sm font-medium text-text-secondary">{stat.label}</p>
          <p className="mt-2 text-3xl font-semibold leading-9 text-text-primary">
            {stat.value}
          </p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-sm bg-success-lightest px-2 py-0.5 text-xs font-medium text-success-darker">
            <TrendingUp className="h-3 w-3" />
            <span>{stat.badge}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
