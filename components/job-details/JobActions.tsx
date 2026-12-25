"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ExternalLink,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";

import { deleteJob, updateApplicationStatus } from "@/actions/jobs";
import type { ApplicationStatus } from "@/types";

const STATUS_OPTIONS: Array<{ value: ApplicationStatus; label: string }> = [
  { value: "new", label: "New" },
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

type Props = {
  jobId?: string;
  initialStatus?: ApplicationStatus;
  applyUrl?: string | null;
  company?: string;
  title?: string;
  showBackLink?: boolean;
  showStatusSelector?: boolean;
  showApplyButton?: boolean;
};

export function JobActions({
  jobId,
  initialStatus = "new",
  applyUrl,
  company = "this company",
  title = "",
  showBackLink = false,
  showStatusSelector = false,
  showApplyButton = false,
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<ApplicationStatus>(initialStatus);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  function handleStatusChange(next: ApplicationStatus) {
    if (!jobId) return;
    setStatus(next);
    setSavedMsg(null);

    startTransition(async () => {
      const res = await updateApplicationStatus(jobId, next);
      if (res.success) {
        setSavedMsg("Status updated");
        setTimeout(() => setSavedMsg(null), 1800);
      }
    });
  }

  function handleDelete() {
    if (!jobId) return;
    startDeleteTransition(async () => {
      const res = await deleteJob(jobId);
      if (res.success) {
        router.push("/find-jobs");
        router.refresh();
      }
    });
  }

  return (
    <>
      {(showBackLink || showStatusSelector) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {showBackLink ? (
            <Link
              href="/find-jobs"
              className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Jobs
            </Link>
          ) : (
            <span />
          )}

          {showStatusSelector && jobId && (
            <div className="flex items-center gap-2">
              {savedMsg && (
                <span className="text-xs font-medium text-success">
                  {savedMsg}
                </span>
              )}
              {isPending && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-text-muted" />
              )}
              <div className="relative">
                <select
                  aria-label="Application status"
                  value={status}
                  onChange={(e) =>
                    handleStatusChange(e.target.value as ApplicationStatus)
                  }
                  className="appearance-none rounded-lg border border-border bg-surface py-1.5 pl-3 pr-8 text-xs font-medium text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      Tracker: {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
              </div>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:text-error disabled:opacity-60"
              >
                {isDeleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Remove
              </button>
            </div>
          )}
        </div>
      )}

      {showApplyButton && applyUrl && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={applyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            {applyUrl.includes("adzuna.")
              ? "Apply via Adzuna"
              : `Apply Now at ${company}`}
            <ExternalLink className="h-4 w-4" />
          </a>

          <a
            href={`https://www.google.com/search?q=${encodeURIComponent(`${company} ${title} vacature OR careers`)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            <Search className="h-4 w-4 text-text-secondary" />
            Find Direct on {company} Careers
          </a>
        </div>
      )}
    </>
  );
}
