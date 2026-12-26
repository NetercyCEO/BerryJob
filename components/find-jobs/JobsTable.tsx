"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, SearchX } from "lucide-react";

import { IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";

import {
  formatDate,
  formatSalary,
  getMatchScoreColor,
  getMatchScoreTextColor,
} from "@/lib/utils";
import type { Job } from "@/types";

type Props = {
  jobs: Job[];
  isLoading?: boolean;
};

function getDisplaySalary(salary: Job["salary"]): string | null {
  if (!salary) return null;
  const formatted = formatSalary(salary);
  return formatted && formatted !== "Not listed" ? formatted : null;
}

function MatchScoreBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-border-light">
        <div
          className={`h-full rounded-full ${getMatchScoreColor(score)}`}
          style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
        />
      </div>
      <span className={`text-sm font-semibold ${getMatchScoreTextColor(score)}`}>
        {score}%
      </span>
    </div>
  );
}

function MboBadge({ accepts }: { accepts: Job["accepts_mbo"] }) {
  if (accepts === "yes") {
    return (
      <span className="inline-flex items-center rounded-full bg-success-lightest px-2 py-0.5 text-[11px] font-medium text-success-foreground">
        Accepts MBO
      </span>
    );
  }
  if (accepts === "no") {
    return (
      <span className="inline-flex items-center rounded-full bg-accent-muted px-2 py-0.5 text-[11px] font-medium text-accent">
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
      <div className="rounded-2xl border border-border bg-surface p-12 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-secondary text-text-muted">
          <SearchX className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-text-primary">
          No jobs found yet
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          Run a Netherlands job search above to discover and score matching
          roles.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile Card List */}
      <div
        className={`space-y-3 transition-opacity md:hidden ${
          isLoading ? "opacity-60" : "opacity-100"
        }`}
      >
        {jobs.map((job) => {
          const score = job.match_score ?? 0;
          const salary = getDisplaySalary(job.salary);
          return (
            <div key={job.id} className="relative">
              <Link
                href={`/find-jobs/${job.id}`}
                className="block rounded-2xl border border-border bg-surface p-3.5 shadow-card transition-colors active:bg-surface-secondary"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-xs font-medium text-text-secondary">
                    {job.company ?? "Unknown"}
                  </span>
                  <span
                    className={`flex-shrink-0 rounded-full bg-surface-secondary px-2.5 py-0.5 text-xs font-semibold ${getMatchScoreTextColor(score)}`}
                  >
                    {score}%
                  </span>
                </div>

                <h3 className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-text-primary">
                  {job.title ?? "Untitled role"}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {job.location && (
                    <span className="text-xs text-text-muted">{job.location}</span>
                  )}
                  {salary && (
                    <span className="text-xs text-text-secondary">· {salary}</span>
                  )}
                  {job.is_internship && (
                    <span className="inline-flex items-center rounded-full bg-info-lightest px-2 py-0.5 text-[11px] font-medium text-info-foreground">
                      Stage
                    </span>
                  )}
                  <MboBadge accepts={job.accepts_mbo} />
                  {job.is_tailored && (
                    <span className="inline-flex items-center rounded-full bg-accent-light px-2 py-0.5 text-[11px] font-medium text-accent">
                      Tailored
                    </span>
                  )}
                  {job.application_status !== "new" && (
                    <span className="inline-flex items-center rounded-full border border-border bg-surface-secondary px-2 py-0.5 text-[11px] font-medium capitalize text-text-dark">
                      {job.application_status}
                    </span>
                  )}
                </div>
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

      {/* Desktop Airy 4-Column Table */}
      <div
        className={`hidden overflow-hidden rounded-2xl border border-border bg-surface shadow-card transition-opacity md:block ${
          isLoading ? "opacity-60" : "opacity-100"
        }`}
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-surface-secondary">
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Role &amp; Company
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Match
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Status
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Found
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {jobs.map((job) => {
              const salary = getDisplaySalary(job.salary);
              const metaParts = [
                job.company ?? "Unknown",
                job.location,
                salary,
              ].filter(Boolean);

              return (
                <tr
                  key={job.id}
                  className="transition-colors hover:bg-surface-secondary"
                >
                  <td className="px-6 py-4">
                    <Link
                      href={`/find-jobs/${job.id}`}
                      className="flex items-start gap-3"
                    >
                      <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-surface-secondary text-text-secondary">
                        <Building2 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-text-primary">
                          {job.title ?? "Untitled role"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-text-secondary">
                          {metaParts.join(" · ")}
                        </p>
                        {(job.is_internship ||
                          job.accepts_mbo === "yes" ||
                          job.accepts_mbo === "no" ||
                          job.is_tailored) && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {job.is_internship && (
                              <span className="inline-flex items-center rounded-full bg-info-lightest px-2 py-0.5 text-[11px] font-medium text-info-foreground">
                                Stage
                              </span>
                            )}
                            <MboBadge accepts={job.accepts_mbo} />
                            {job.is_tailored && (
                              <span className="inline-flex items-center rounded-full bg-accent-light px-2 py-0.5 text-[11px] font-medium text-accent">
                                Tailored
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/find-jobs/${job.id}`}>
                      <MatchScoreBar score={job.match_score ?? 0} />
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/find-jobs/${job.id}`}>
                      <span className="inline-flex items-center rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 text-xs font-medium capitalize text-text-dark">
                        {job.application_status}
                      </span>
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-muted">
                    <Link href={`/find-jobs/${job.id}`}>
                      {formatDate(job.found_at)}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {jobs.length > 0 && (
        <p className="text-right text-xs text-text-muted">
          Jobs by{" "}
          <a
            href="https://www.adzuna.nl"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-text-secondary underline underline-offset-2 hover:text-text-primary"
          >
            Adzuna
          </a>
        </p>
      )}
    </div>
  );
}
