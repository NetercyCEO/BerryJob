"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
} from "lucide-react";

import { updateApplicationStatus } from "@/actions/jobs";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { CompanyMonogram } from "@/components/ui/CompanyMonogram";
import { MatchRing } from "@/components/ui/MatchRing";
import { triggerNavFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";
import { formatSalary } from "@/lib/utils";
import type { ApplicationStatus, Job } from "@/types";

const STATUS_CHANGED_EVENT = "berryjob:status-changed";

const SEGMENT_STATUSES: Array<{
  value: ApplicationStatus;
  label: string;
  toast: string;
  tone: "success" | "default";
}> = [
  { value: "saved", label: "Saved", toast: "Saved", tone: "success" },
  { value: "applied", label: "Applied", toast: "Applied ✓", tone: "success" },
  {
    value: "interview",
    label: "Interview",
    toast: "Moved to Interview",
    tone: "success",
  },
  { value: "offer", label: "Offer", toast: "Moved to Offer", tone: "success" },
  {
    value: "rejected",
    label: "Rejected",
    toast: "Marked as Rejected",
    tone: "default",
  },
];

type Props = {
  job: Job;
  initialStatus: ApplicationStatus;
  applyUrl: string | null;
};

function formatJobType(jobType: string | null, isInternship: boolean): string | null {
  if (jobType) {
    const normalized = jobType.replace(/[_-]/g, " ").trim();
    if (normalized) {
      return normalized
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    }
  }
  return isInternship ? "Internship" : null;
}

function getCleanSalary(salary: string | null): string | null {
  if (!salary) return null;
  const formatted = formatSalary(salary);
  return formatted && formatted !== "—" && formatted !== "Not listed"
    ? formatted
    : null;
}

function formatCompactFound(dateString: string): string {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Found just now";
  if (diffHours < 24) return `Found ${diffHours}h ago`;
  if (diffDays < 7) return `Found ${diffDays}d ago`;
  return `Found ${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
}

function getSegmentPillClass(
  value: ApplicationStatus,
  active: boolean,
): string {
  if (!active) {
    return "border-border bg-surface-secondary text-text-secondary hover:bg-surface hover:text-text-primary";
  }
  if (value === "applied" || value === "offer") {
    return "border-success-light bg-success-lightest text-success-foreground";
  }
  if (value === "rejected") {
    return "border-border-muted bg-surface-tertiary text-text-primary";
  }
  return "border-accent/35 bg-accent-light text-accent";
}

export function JobInfo({ job, initialStatus, applyUrl }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<ApplicationStatus>(initialStatus);
  const [clickedApply, setClickedApply] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const handleSync = (event: Event) => {
      const custom = event as CustomEvent<{
        jobId: string;
        status: ApplicationStatus;
      }>;
      if (custom.detail?.jobId === job.id) {
        setStatus(custom.detail.status);
      }
    };
    window.addEventListener(STATUS_CHANGED_EVENT, handleSync);
    return () => window.removeEventListener(STATUS_CHANGED_EVENT, handleSync);
  }, [job.id]);

  const company = job.company ?? "Unknown Company";
  const jobType = formatJobType(job.job_type, job.is_internship);
  const salary = getCleanSalary(job.salary);
  const foundText = formatCompactFound(job.found_at);
  const primaryApplyHref =
    applyUrl ??
    `https://www.google.com/search?q=${encodeURIComponent(`${company} ${job.title ?? ""} vacature OR careers`)}`;

  function handleSelectStatus(next: ApplicationStatus) {
    if (next === status || isPending) return;
    const prev = status;
    const meta = SEGMENT_STATUSES.find((item) => item.value === next);
    setStatus(next);
    window.dispatchEvent(
      new CustomEvent(STATUS_CHANGED_EVENT, {
        detail: { jobId: job.id, status: next },
      }),
    );

    startTransition(async () => {
      const res = await updateApplicationStatus(job.id, next);
      if (res.success) {
        if (meta) {
          showToast({ message: meta.toast, tone: meta.tone });
        }
        router.refresh();
      } else {
        setStatus(prev);
        window.dispatchEvent(
          new CustomEvent(STATUS_CHANGED_EVENT, {
            detail: { jobId: job.id, status: prev },
          }),
        );
        showToast({
          message: res.error ?? "Could not update status.",
          tone: "error",
        });
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <CompanyMonogram
            name={job.company}
            size="lg"
            className="mt-0.5 flex-shrink-0"
          />

          <div className="min-w-0">
            <h1 className="page-title break-words">
              {job.title ?? "Untitled Role"}
            </h1>
            <p className="mt-1 text-sm font-medium text-text-secondary">
              {company}
            </p>
          </div>
        </div>

        <MatchRing
          score={job.match_score ?? 0}
          size={44}
          animate
          className="flex-shrink-0 lg:hidden"
        />
      </div>

      {/* Single inline editorial meta row */}
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-text-secondary">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-text-muted" aria-hidden="true" />
          <span>{job.location ?? "Netherlands"}</span>
        </span>

        {jobType && (
          <>
            <span className="text-text-muted" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BriefcaseBusiness
                className="h-4 w-4 text-text-muted"
                aria-hidden="true"
              />
              <span>{jobType}</span>
            </span>
          </>
        )}

        {salary && (
          <>
            <span className="text-text-muted" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-text-primary">{salary}</span>
          </>
        )}

        <span className="text-text-muted" aria-hidden="true">
          ·
        </span>
        <span className="inline-flex items-center gap-1.5 text-text-muted">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>{foundText}</span>
        </span>
      </div>

      {/* Quiet contextual badges */}
      {(job.is_internship ||
        job.accepts_mbo === "yes" ||
        job.accepts_mbo === "no" ||
        job.is_tailored) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {job.is_internship && (
            <span className="inline-flex items-center rounded-full bg-surface-tertiary px-3 py-1 text-xs font-medium text-text-secondary">
              Stage
            </span>
          )}
          {job.accepts_mbo === "yes" && (
            <span className="inline-flex items-center rounded-full bg-surface-tertiary px-3 py-1 text-xs font-medium text-text-secondary">
              Accepts MBO
            </span>
          )}
          {job.accepts_mbo === "no" && (
            <span className="inline-flex items-center rounded-full bg-surface-tertiary px-3 py-1 text-xs font-medium text-text-secondary">
              HBO / WO
            </span>
          )}
          {job.is_tailored && (
            <span className="inline-flex items-center rounded-full bg-accent-light px-3 py-1 text-xs font-medium text-accent">
              Tailored
              {job.tailored_match_score != null
                ? ` · ${job.tailored_match_score}%`
                : ""}
            </span>
          )}
        </div>
      )}

      {/* Mobile / tablet primary Apply CTA + segmented status pills (desktop renders in sticky sidebar) */}
      <div className="mt-5 space-y-3 border-t border-border pt-4 lg:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          <HapticBox
            className="relative flex-1"
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              setClickedApply(true);
              window.open(primaryApplyHref, "_blank", "noopener,noreferrer");
            }}
          >
            <a
              href={primaryApplyHref}
              target="_blank"
              rel="noreferrer"
              onClick={() => setClickedApply(true)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
            >
              Apply
              <ExternalLink className="h-4 w-4 opacity-90" aria-hidden="true" />
            </a>
          </HapticBox>

          {clickedApply && status !== "applied" && (
            <HapticBox
              overlayClassName="rounded-full"
              disabled={isPending}
              onTap={() => {
                triggerNavFeedback();
                handleSelectStatus("applied");
              }}
            >
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  triggerNavFeedback();
                  handleSelectStatus("applied");
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                )}
                Mark as applied
              </button>
            </HapticBox>
          )}
        </div>

        <div
          role="group"
          aria-label="Application status"
          className="flex flex-wrap items-center gap-1.5"
        >
          {SEGMENT_STATUSES.map((item) => {
            const active = status === item.value;
            return (
              <HapticBox
                key={item.value}
                overlayClassName="rounded-full"
                disabled={isPending}
                onTap={() => {
                  triggerNavFeedback();
                  handleSelectStatus(item.value);
                }}
              >
                <button
                  type="button"
                  disabled={isPending}
                  aria-pressed={active}
                  onClick={() => {
                    triggerNavFeedback();
                    handleSelectStatus(item.value);
                  }}
                  className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${getSegmentPillClass(item.value, active)}`}
                >
                  {item.label}
                </button>
              </HapticBox>
            );
          })}
        </div>
      </div>
    </section>
  );
}
