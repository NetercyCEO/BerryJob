import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  DollarSign,
  ExternalLink,
  MapPin,
} from "lucide-react";

import { formatDate, formatSalary } from "@/lib/utils";
import type { Job } from "@/types";

type Props = {
  job: Job;
};

function formatJobType(jobType: string | null): string {
  if (!jobType) return "—";
  const normalized = jobType.replace(/[_-]/g, " ").trim();
  if (!normalized) return "—";
  return normalized
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function JobInfo({ job }: Props) {
  const applyUrl = job.external_apply_url ?? job.source_url;
  const infoCards = [
    {
      label: "Salary Est.",
      value: formatSalary(job.salary),
      icon: DollarSign,
      iconBg: "bg-success-lightest",
      iconColor: "text-success",
    },
    {
      label: "Location",
      value: job.location ?? "Netherlands",
      icon: MapPin,
      iconBg: "bg-info-lightest",
      iconColor: "text-info-medium",
    },
    {
      label: "Job Type",
      value: formatJobType(job.job_type),
      icon: BriefcaseBusiness,
      iconBg: "bg-accent-muted",
      iconColor: "text-accent",
    },
    {
      label: "Date Found",
      value: formatDate(job.found_at),
      icon: CalendarDays,
      iconBg: "bg-surface-secondary",
      iconColor: "text-text-secondary",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-border bg-surface-secondary text-text-secondary">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold leading-8 text-text-primary">
                {job.title ?? "Untitled Role"}
              </h1>
              <p className="mt-0.5 text-sm font-medium text-text-secondary">
                {job.company ?? "Unknown Company"}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-success-lightest px-3 py-1 text-xs font-medium text-success-foreground">
                  {job.match_score ?? 0}% Match
                </span>
                {job.is_tailored && job.tailored_match_score != null && (
                  <span className="inline-flex items-center rounded-full bg-accent-light px-3 py-1 text-xs font-medium text-accent">
                    {job.tailored_match_score}% Tailored
                  </span>
                )}
                {job.is_internship && (
                  <span className="inline-flex items-center rounded-full bg-info-lightest px-3 py-1 text-xs font-medium text-info-foreground">
                    Internship (Stage)
                  </span>
                )}
                {job.accepts_mbo === "yes" && (
                  <span className="inline-flex items-center rounded-full bg-success-lightest px-3 py-1 text-xs font-medium text-success-foreground">
                    Accepts MBO
                  </span>
                )}
                {job.accepts_mbo === "no" && (
                  <span className="inline-flex items-center rounded-full bg-accent-muted px-3 py-1 text-xs font-medium text-accent">
                    HBO / WO Only
                  </span>
                )}
              </div>
            </div>
          </div>

          {applyUrl && (
            <a
              href={applyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 flex-shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
            >
              View Job Post
              <ExternalLink className="h-4 w-4 text-text-muted" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {infoCards.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              className="flex min-h-20 items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-card"
            >
              <div
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
              >
                <Icon className={`h-5 w-5 ${item.iconColor}`} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-5 text-text-primary">
                  {item.value}
                </p>
                <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-text-muted">
                  {item.label}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
