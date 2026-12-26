"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass } from "lucide-react";

import { IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { CompanyMonogram } from "@/components/ui/CompanyMonogram";
import { MatchRing } from "@/components/ui/MatchRing";
import { triggerNavFeedback } from "@/lib/feedback";
import { formatSalary } from "@/lib/utils";
import type { ApplicationStatus, Job } from "@/types";

type Props = {
  jobs: Job[];
  isLoading?: boolean;
};

function getDisplaySalary(salary: Job["salary"]): string | null {
  if (!salary) return null;
  const formatted = formatSalary(salary);
  return formatted && formatted !== "Not listed" && formatted !== "—"
    ? formatted
    : null;
}

function formatCompactDate(dateString: string): string {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getStatusBadgeClass(status: ApplicationStatus): string {
  if (status === "applied" || status === "offer") {
    return "bg-success-lightest text-success-foreground";
  }
  if (status === "rejected") {
    return "bg-surface-tertiary text-text-muted";
  }
  return "border border-border bg-surface-secondary text-text-secondary";
}

function MboBadge({ accepts }: { accepts: Job["accepts_mbo"] }) {
  if (accepts === "yes") {
    return (
      <span className="inline-flex items-center rounded-full bg-surface-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
        Accepts MBO
      </span>
    );
  }
  if (accepts === "no") {
    return (
      <span className="inline-flex items-center rounded-full bg-surface-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
        HBO/WO
      </span>
    );
  }
  return null;
}

export function JobsTable({ jobs, isLoading = false }: Props) {
  const router = useRouter();

  if (jobs.length === 0 && !isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/15 bg-accent-muted text-accent">
          <Compass className="h-5 w-5" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-medium tracking-[-0.02em] text-text-darkest">
          No matches yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-text-muted">
          Search a Dutch role above or loosen a filter to surface openings
          matched to your profile.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`space-y-2.5 transition-opacity ${
        isLoading ? "opacity-60" : "opacity-100"
      }`}
    >
      {/* Mobile Curated Card List */}
      <div className="space-y-2.5 md:hidden">
        {jobs.map((job, index) => {
          const score = job.match_score ?? 0;
          const salary = getDisplaySalary(job.salary);
          const metaParts = [
            job.company ?? "Unknown",
            job.location,
            formatCompactDate(job.found_at),
          ].filter(Boolean);
          const hasBadges =
            Boolean(salary) ||
            job.is_internship ||
            job.accepts_mbo === "yes" ||
            job.accepts_mbo === "no" ||
            job.is_tailored ||
            job.application_status !== "new";

          return (
            <div
              key={job.id}
              className={`relative ${index < 8 ? "animate-fg-fade" : ""}`}
              style={
                index < 8
                  ? { animationDelay: `${index * 30}ms` }
                  : undefined
              }
            >
              <Link
                href={`/find-jobs/${job.id}`}
                className="block rounded-2xl border border-border bg-surface p-4 shadow-card transition-colors active:bg-surface-secondary"
              >
                <div className="flex items-start gap-3">
                  <CompanyMonogram name={job.company} size="md" />

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-text-primary">
                      {job.title ?? "Untitled role"}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-text-secondary">
                      {metaParts.join(" · ")}
                    </p>
                  </div>

                  <MatchRing
                    score={score}
                    size={36}
                    className="flex-shrink-0"
                  />
                </div>

                {hasBadges && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 pl-[52px]">
                    {salary && (
                      <span className="inline-flex items-center rounded-full bg-surface-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                        {salary}
                      </span>
                    )}
                    {job.is_internship && (
                      <span className="inline-flex items-center rounded-full bg-surface-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                        Stage
                      </span>
                    )}
                    <MboBadge accepts={job.accepts_mbo} />
                    {job.is_tailored && (
                      <span className="inline-flex items-center rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent">
                        Tailored
                      </span>
                    )}
                    {job.application_status !== "new" && (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClass(job.application_status)}`}
                      >
                        {job.application_status}
                      </span>
                    )}
                  </div>
                )}
              </Link>
              <IOSHapticOverlay
                className="rounded-2xl"
                stopPropagation
                onTap={() => {
                  triggerNavFeedback();
                  router.push(`/find-jobs/${job.id}`);
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Desktop Curated Job List */}
      <div className="hidden flex-col gap-2.5 md:flex">
        {jobs.map((job, index) => {
          const score = job.match_score ?? 0;
          const salary = getDisplaySalary(job.salary);
          const metaParts = [
            job.company ?? "Unknown",
            job.location,
            salary,
            formatCompactDate(job.found_at),
          ].filter(Boolean);
          const hasBadges =
            job.is_internship ||
            job.accepts_mbo === "yes" ||
            job.accepts_mbo === "no" ||
            job.is_tailored;

          return (
            <Link
              key={job.id}
              href={`/find-jobs/${job.id}`}
              className={`card-lift group flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-5 py-4 shadow-card transition-colors hover:border-border-muted ${
                index < 8 ? "animate-fg-fade" : ""
              }`}
              style={
                index < 8
                  ? { animationDelay: `${index * 30}ms` }
                  : undefined
              }
            >
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                <CompanyMonogram name={job.company} size="md" />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-text-primary transition-colors group-hover:text-accent">
                    {job.title ?? "Untitled role"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-text-secondary">
                    {metaParts.join(" · ")}
                  </p>
                  {hasBadges && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {job.is_internship && (
                        <span className="inline-flex items-center rounded-full bg-surface-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                          Stage
                        </span>
                      )}
                      <MboBadge accepts={job.accepts_mbo} />
                      {job.is_tailored && (
                        <span className="inline-flex items-center rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent">
                          Tailored
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-shrink-0 items-center gap-4">
                {job.application_status !== "new" && (
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusBadgeClass(job.application_status)}`}
                  >
                    {job.application_status}
                  </span>
                )}
                <MatchRing score={score} size={36} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
