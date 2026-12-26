"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Loader2,
} from "lucide-react";

import { updateApplicationStatus } from "@/actions/jobs";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { MatchRing } from "@/components/ui/MatchRing";
import { triggerNavFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";
import type { ApplicationStatus } from "@/types";

const STATUS_CHANGED_EVENT = "berryjob:status-changed";

const SIDEBAR_STATUSES: Array<{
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
  jobId: string;
  initialStatus: ApplicationStatus;
  title: string;
  company: string;
  location: string | null;
  applyUrl: string | null;
};

type SidebarProps = {
  jobId: string;
  initialStatus: ApplicationStatus;
  matchScore: number;
  isTailored: boolean;
  tailoredMatchScore: number | null;
  title: string;
  company: string;
  applyUrl: string | null;
};

function getPrimaryApplyHref(
  applyUrl: string | null,
  company: string,
  title: string,
): string {
  if (applyUrl) return applyUrl;
  return `https://www.google.com/search?q=${encodeURIComponent(`${company} ${title} vacature OR careers`)}`;
}

function getSidebarPillClass(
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

export function ApplyOptionsCard({
  jobId,
  initialStatus,
  title,
  company,
  location,
  applyUrl,
}: Props) {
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
      if (custom.detail?.jobId === jobId) {
        setStatus(custom.detail.status);
      }
    };
    window.addEventListener(STATUS_CHANGED_EVENT, handleSync);
    return () => window.removeEventListener(STATUS_CHANGED_EVENT, handleSync);
  }, [jobId]);

  const searchQuery = `${title} ${company}`.trim();
  const loc = location ?? "Nederland";
  const directGoogleHref = `https://www.google.com/search?q=${encodeURIComponent(`${company} ${title} vacature OR careers`)}`;
  const primaryApplyHref = getPrimaryApplyHref(applyUrl, company, title);

  const boardLinks = [
    ...(applyUrl
      ? [
          {
            label: `Google (${company})`,
            href: directGoogleHref,
          },
        ]
      : []),
    {
      label: "Google Jobs",
      href: `https://www.google.com/search?q=${encodeURIComponent(`${searchQuery} ${location ?? "Netherlands"}`)}&ibp=htl;jobs`,
    },
    {
      label: "Indeed NL",
      href: `https://nl.indeed.com/jobs?q=${encodeURIComponent(searchQuery)}&l=${encodeURIComponent(loc)}`,
    },
    {
      label: "Nationale Vacaturebank",
      href: `https://www.nationalevacaturebank.nl/vacature/zoeken?query=${encodeURIComponent(searchQuery)}`,
    },
    {
      label: "Jobbird",
      href: `https://www.jobbird.com/nl/vacature?s=${encodeURIComponent(searchQuery)}`,
    },
    {
      label: "Werkzoeken.nl",
      href: `https://www.werkzoeken.nl/vacatures/?what=${encodeURIComponent(searchQuery)}`,
    },
  ];

  function handleMarkApplied() {
    if (isPending) return;
    const prev = status;
    setStatus("applied");
    window.dispatchEvent(
      new CustomEvent(STATUS_CHANGED_EVENT, {
        detail: { jobId, status: "applied" },
      }),
    );

    startTransition(async () => {
      const res = await updateApplicationStatus(jobId, "applied");
      if (res.success) {
        showToast({ message: "Applied ✓", tone: "success" });
        router.refresh();
      } else {
        setStatus(prev);
        window.dispatchEvent(
          new CustomEvent(STATUS_CHANGED_EVENT, {
            detail: { jobId, status: prev },
          }),
        );
        showToast({
          message: res.error ?? "Failed to update status.",
          tone: "error",
        });
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-text-primary">Apply</h2>
          <p className="mt-0.5 text-xs text-text-muted">
            {applyUrl
              ? `Direct listing for ${company}`
              : `Search careers directly for ${company}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {status === "applied" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-lightest px-3 py-1.5 text-xs font-medium text-success-foreground">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Applied
            </span>
          )}

          <HapticBox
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
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
            >
              Apply
              <ExternalLink className="h-4 w-4 opacity-90" aria-hidden="true" />
            </a>
          </HapticBox>
        </div>
      </div>

      {clickedApply && status !== "applied" && (
        <div className="animate-fg-fade mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/25 bg-accent-muted px-4 py-3">
          <p className="text-xs font-medium text-text-primary">
            Submitted your application?
          </p>
          <HapticBox
            overlayClassName="rounded-full"
            disabled={isPending}
            onTap={() => {
              triggerNavFeedback();
              handleMarkApplied();
            }}
          >
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                triggerNavFeedback();
                handleMarkApplied();
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 text-success" />
              )}
              Mark as applied
            </button>
          </HapticBox>
        </div>
      )}

      <details className="group mt-5 border-t border-border pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary [&::-webkit-details-marker]:hidden">
          <span>More places to apply</span>
          <ChevronDown
            className="h-4 w-4 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="mt-3 flex flex-wrap gap-2">
          {boardLinks.map((board) => (
            <a
              key={board.label}
              href={board.href}
              target="_blank"
              rel="noreferrer"
              onClick={() => setClickedApply(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface hover:text-accent"
            >
              {board.label}
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
          ))}
        </div>
      </details>
    </section>
  );
}

export function JobSummarySidebar({
  jobId,
  initialStatus,
  matchScore,
  isTailored,
  tailoredMatchScore,
  title,
  company,
  applyUrl,
}: SidebarProps) {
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
      if (custom.detail?.jobId === jobId) {
        setStatus(custom.detail.status);
      }
    };
    window.addEventListener(STATUS_CHANGED_EVENT, handleSync);
    return () => window.removeEventListener(STATUS_CHANGED_EVENT, handleSync);
  }, [jobId]);

  const primaryApplyHref = getPrimaryApplyHref(applyUrl, company, title);

  function handleSelectStatus(next: ApplicationStatus) {
    if (next === status || isPending) return;
    const prev = status;
    const meta = SIDEBAR_STATUSES.find((item) => item.value === next);
    setStatus(next);
    window.dispatchEvent(
      new CustomEvent(STATUS_CHANGED_EVENT, {
        detail: { jobId, status: next },
      }),
    );

    startTransition(async () => {
      const res = await updateApplicationStatus(jobId, next);
      if (res.success) {
        if (meta) {
          showToast({ message: meta.toast, tone: meta.tone });
        }
        router.refresh();
      } else {
        setStatus(prev);
        window.dispatchEvent(
          new CustomEvent(STATUS_CHANGED_EVENT, {
            detail: { jobId, status: prev },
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
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
      <div className="flex items-center gap-4">
        <MatchRing score={matchScore} size={52} animate />
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
            Profile Match
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-text-primary">
            {company}
          </p>
          {isTailored && (
            <span className="mt-1 inline-flex items-center rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent">
              Tailored
              {tailoredMatchScore != null ? ` · ${tailoredMatchScore}%` : ""}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <HapticBox
          className="relative block w-full"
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

        {status === "applied" ? (
          <div className="flex items-center justify-center gap-1.5 rounded-full bg-success-lightest px-4 py-2 text-xs font-medium text-success-foreground">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Applied on Tracker
          </div>
        ) : (
          <HapticBox
            className="relative block w-full"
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
              className={`inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors disabled:opacity-60 ${
                clickedApply
                  ? "border-accent/40 bg-accent-muted text-accent"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
              }`}
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Mark as applied
            </button>
          </HapticBox>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-text-muted">
          Tracker Status
        </p>
        <div
          role="group"
          aria-label="Application status"
          className="flex flex-wrap gap-1.5"
        >
          {SIDEBAR_STATUSES.map((item) => {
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
                  className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-60 ${getSidebarPillClass(item.value, active)}`}
                >
                  {item.label}
                </button>
              </HapticBox>
            );
          })}
        </div>
      </div>
    </div>
  );
}
