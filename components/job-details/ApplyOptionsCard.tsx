"use client";

import { useState, useTransition } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Search,
  AlertTriangle,
  XCircle,
} from "lucide-react";

import { notifyGeminiUsageUpdated } from "@/components/layout/GeminiUsageBar";

type VerifiedLink = {
  title: string;
  url: string;
  hostname: string;
  sourceName: string;
  status: "open" | "check_in_browser" | "unavailable" | "closed";
  statusLabel: string;
};

type VerifyResponse = {
  grounded: boolean;
  summary: string;
  note: string | null;
  links: VerifiedLink[];
};

type Props = {
  jobId: string;
  title: string;
  company: string;
  location: string | null;
  applyUrl: string | null;
};

function statusBadgeClasses(status: VerifiedLink["status"]): string {
  if (status === "open") {
    return "bg-success-lightest text-success-foreground";
  }
  if (status === "check_in_browser") {
    return "bg-info-lightest text-info-foreground";
  }
  if (status === "unavailable") {
    return "bg-warning text-warning-foreground";
  }
  return "bg-accent-muted text-error";
}

function StatusIcon({ status }: { status: VerifiedLink["status"] }) {
  if (status === "open") return <CheckCircle2 className="h-3.5 w-3.5" />;
  if (status === "unavailable") return <AlertTriangle className="h-3.5 w-3.5" />;
  if (status === "closed") return <XCircle className="h-3.5 w-3.5" />;
  return <Globe className="h-3.5 w-3.5" />;
}

export function ApplyOptionsCard({
  jobId,
  title,
  company,
  location,
  applyUrl,
}: Props) {
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, startTransition] = useTransition();

  const searchQuery = `${title} ${company}`.trim();
  const loc = location ?? "Nederland";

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
    {
      label: `${company} Careers`,
      href: `https://www.google.com/search?q=${encodeURIComponent(`${company} ${title} vacature OR careers`)}`,
    },
  ];

  function handleCheckLiveLinks() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}/verify-links`, {
          method: "POST",
        });
        const json = (await res.json()) as {
          success: boolean;
          data?: VerifyResponse;
          error?: string;
        };

        notifyGeminiUsageUpdated();

        if (!res.ok || !json.success || !json.data) {
          setError(
            json.error ?? "Could not check live links. Please try again.",
          );
          return;
        }

        setResult(json.data);
      } catch {
        setError("Network error. Please try again.");
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Where to Apply
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Find this vacancy on live job boards or the employer&apos;s website
            and check if it&apos;s still open.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={isChecking}
          onClick={handleCheckLiveLinks}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {isChecking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Checking Google for live links...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Check Live Links on Google
            </>
          )}
        </button>

        {applyUrl && (
          <a
            href={applyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            {applyUrl.includes("adzuna.")
              ? "Open Adzuna Listing"
              : `Apply Now at ${company}`}
            <ExternalLink className="h-4 w-4 text-text-secondary" />
          </a>
        )}
      </div>

      {error && <p className="mt-3 text-sm text-error">{error}</p>}

      {result && (
        <div className="mt-5 space-y-3 border-t border-border pt-4">
          {result.note && (
            <div className="rounded-xl border border-border bg-info-lightest px-4 py-3 text-xs text-info-foreground">
              {result.note}
            </div>
          )}

          {result.summary && (
            <p className="text-sm leading-6 text-text-primary">
              {result.summary}
            </p>
          )}

          {result.links.length > 0 ? (
            <div className="space-y-2.5">
              {result.links.map((link) => (
                <div
                  key={link.url}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-text-primary">
                        {link.sourceName}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusBadgeClasses(link.status)}`}
                      >
                        <StatusIcon status={link.status} />
                        {link.statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-text-secondary">
                      {link.title}
                    </p>
                    <p className="truncate text-[11px] text-text-muted">
                      {link.hostname}
                    </p>
                  </div>

                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-9 flex-shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
                  >
                    Apply
                    <ExternalLink className="h-3.5 w-3.5 text-text-secondary" />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            result.grounded && (
              <p className="text-xs text-text-muted">
                No extra direct listings were returned by Google Search. Try the
                Dutch job board links below.
              </p>
            )
          )}
        </div>
      )}

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
          Quick search on Dutch job boards
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {boardLinks.map((board) => (
            <a
              key={board.label}
              href={board.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-accent-muted hover:text-accent"
            >
              {board.label}
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
