"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CheckCircle2, ExternalLink, Loader2, Search } from "lucide-react";

import { updateApplicationStatus } from "@/actions/jobs";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import type { ApplicationStatus } from "@/types";

type Props = {
  jobId: string;
  initialStatus: ApplicationStatus;
  title: string;
  company: string;
  location: string | null;
  applyUrl: string | null;
};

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

  const searchQuery = `${title} ${company}`.trim();
  const loc = location ?? "Nederland";
  const directGoogleHref = `https://www.google.com/search?q=${encodeURIComponent(`${company} ${title} vacature OR careers`)}`;

  const boardLinks = [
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
    startTransition(async () => {
      const res = await updateApplicationStatus(jobId, "applied");
      if (res.success) {
        setStatus("applied");
        router.refresh();
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div>
        <h2 className="text-base font-semibold text-text-primary">
          Where to Apply
        </h2>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <HapticBox
          className="relative flex flex-1"
          overlayClassName="rounded-lg"
          onTap={() => {
            triggerNavFeedback();
            setClickedApply(true);
            window.open(directGoogleHref, "_blank", "noopener,noreferrer");
          }}
        >
          <a
            href={directGoogleHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => setClickedApply(true)}
            className="inline-flex min-h-11 w-full flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            <Search className="h-4 w-4" />
            Search &amp; Apply on Google ({company})
            <ExternalLink className="h-3.5 w-3.5 opacity-90" />
          </a>
        </HapticBox>

        {applyUrl && (
          <a
            href={applyUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => setClickedApply(true)}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            {applyUrl.includes("adzuna.")
              ? "Open Adzuna Listing"
              : `Apply Now at ${company}`}
            <ExternalLink className="h-4 w-4 text-text-secondary" />
          </a>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
          Other Dutch job boards
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {boardLinks.map((board) => (
            <a
              key={board.label}
              href={board.href}
              target="_blank"
              rel="noreferrer"
              onClick={() => setClickedApply(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-accent-muted hover:text-accent"
            >
              {board.label}
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        {status === "applied" ? (
          <div className="inline-flex items-center gap-2 rounded-full bg-success-lightest px-3.5 py-1.5 text-xs font-medium text-success-foreground">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Marked as Applied on your Tracker
          </div>
        ) : (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
              clickedApply
                ? "border-accent bg-accent-muted"
                : "border-border bg-surface-secondary"
            }`}
          >
            <p className="text-xs font-medium text-text-primary">
              Submitted your application?
            </p>
            <HapticBox
              overlayClassName="rounded-lg"
              disabled={isPending}
              onTap={() => {
                triggerNavFeedback();
                handleMarkApplied();
              }}
            >
              <button
                type="button"
                disabled={isPending}
                onClick={handleMarkApplied}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Mark as Applied
              </button>
            </HapticBox>
          </div>
        )}
      </div>
    </section>
  );
}
