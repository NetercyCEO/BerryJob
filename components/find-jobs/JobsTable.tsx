import Link from "next/link";
import { Building2, SearchX } from "lucide-react";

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

function MatchScoreBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-1 w-20 overflow-hidden rounded-full bg-border-light sm:w-24">
        <div
          className={`h-full rounded-full ${getMatchScoreColor(score)}`}
          style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
        />
      </div>
      <span className={`text-sm font-medium ${getMatchScoreTextColor(score)}`}>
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
  return (
    <span className="inline-flex items-center rounded-full bg-surface-secondary px-2 py-0.5 text-[11px] font-medium text-text-muted">
      MBO ?
    </span>
  );
}

export function JobsTable({ jobs, isLoading = false }: Props) {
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
          Run a Netherlands job search above or ask Muse to discover and score
          matching roles for you.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        className={`overflow-x-auto rounded-2xl border border-border bg-surface shadow-card transition-opacity ${
          isLoading ? "opacity-60" : "opacity-100"
        }`}
      >
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-surface-secondary">
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Company
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Role &amp; Badges
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Match Score
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Salary Est.
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Status
              </th>
              <th className="px-6 py-3 text-xs font-medium uppercase tracking-wide text-text-secondary">
                Date Found
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {jobs.map((job) => (
              <tr
                key={job.id}
                className="transition-colors hover:bg-surface-secondary"
              >
                <td className="px-6 py-4">
                  <Link
                    href={`/find-jobs/${job.id}`}
                    className="flex items-center gap-3 text-sm font-medium text-text-primary"
                  >
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-secondary">
                      <Building2 className="h-4 w-4" />
                    </span>
                    <span className="truncate max-w-[160px]">
                      {job.company ?? "Unknown"}
                    </span>
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <Link href={`/find-jobs/${job.id}`} className="block">
                    <p className="text-sm font-medium text-text-primary">
                      {job.title ?? "Untitled role"}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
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
                      {job.location && (
                        <span className="text-xs text-text-muted">
                          {job.location}
                        </span>
                      )}
                    </div>
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <Link href={`/find-jobs/${job.id}`}>
                    <MatchScoreBar score={job.match_score ?? 0} />
                  </Link>
                </td>
                <td className="px-6 py-4 text-sm text-text-secondary">
                  <Link href={`/find-jobs/${job.id}`}>
                    {formatSalary(job.salary)}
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
            ))}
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
