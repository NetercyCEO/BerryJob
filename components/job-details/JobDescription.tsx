"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ExternalLink,
  FileText,
  Loader2,
  Sparkles,
} from "lucide-react";

import { notifyGeminiUsageUpdated } from "@/components/layout/GeminiUsageBar";

type Props = {
  jobId: string;
  summary: string | null;
  aboutRole: string | null;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  benefits: string[];
  sourceUrl: string | null;
};

type BulletSection = {
  title: string;
  items: string[];
};

function isTruncatedPreview(description: string | null): boolean {
  if (!description) return false;
  const trimmed = description.trim();
  return trimmed.endsWith("…") || trimmed.endsWith("...");
}

function cleanLegacyText(text: string): string {
  return text
    .replace(/([.?!])([A-Z])/g, "$1\n\n$2")
    .replace(/([a-z])([A-Z][a-z]+\s(?:jij|ons|jouw|wat|hoe|de|het)\b)/g, "$1\n\n$2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function BulletList({ section }: { section: BulletSection }) {
  if (section.items.length === 0) return null;

  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {section.title}
      </h3>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm leading-6 text-text-primary">
        {section.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function JobDescription({
  jobId,
  summary,
  aboutRole,
  responsibilities,
  requirements,
  niceToHave,
  benefits,
  sourceUrl,
}: Props) {
  const [summaryState, setSummaryState] = useState<string | null>(summary);
  const [responsibilitiesState, setResponsibilitiesState] =
    useState<string[]>(responsibilities);
  const [requirementsState, setRequirementsState] =
    useState<string[]>(requirements);
  const [niceToHaveState, setNiceToHaveState] = useState<string[]>(niceToHave);
  const [benefitsState, setBenefitsState] = useState<string[]>(benefits);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const didAutoRequestRef = useRef(false);

  const hasSummary =
    Boolean(summaryState?.trim()) ||
    responsibilitiesState.length > 0 ||
    requirementsState.length > 0;

  const generateSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/jobs/${jobId}/summarize`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: {
          summary: string | null;
          responsibilities: string[];
          requirements: string[];
          niceToHave: string[];
          benefits: string[];
        };
        error?: string;
      };

      if (!res.ok || !json.success || !json.data) {
        setError(json.error ?? "Could not summarize this job right now.");
        notifyGeminiUsageUpdated();
        return;
      }

      setSummaryState(json.data.summary);
      setResponsibilitiesState(json.data.responsibilities);
      setRequirementsState(json.data.requirements);
      setNiceToHaveState(json.data.niceToHave);
      setBenefitsState(json.data.benefits);
      notifyGeminiUsageUpdated();
    } catch {
      setError("Network error while summarizing. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    if (hasSummary || !aboutRole?.trim() || didAutoRequestRef.current) return;
    didAutoRequestRef.current = true;
    void generateSummary();
  }, [hasSummary, aboutRole, generateSummary]);

  const primarySections: BulletSection[] = [
    { title: "What you'll do", items: responsibilitiesState },
    { title: "What they're looking for", items: requirementsState },
  ].filter((section) => section.items.length > 0);

  const secondarySections: BulletSection[] = [
    { title: "Nice to have", items: niceToHaveState },
    { title: "Perks & details", items: benefitsState },
  ].filter((section) => section.items.length > 0);

  const showFullLink = isTruncatedPreview(aboutRole) && sourceUrl;

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
            <FileText className="h-4 w-4" />
          </div>
          <h2 className="text-base font-semibold text-text-primary">
            Job Summary
          </h2>
          {hasSummary ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-light px-2.5 py-0.5 text-[11px] font-medium text-accent">
              <Sparkles className="h-3 w-3" />
              AI Summary
            </span>
          ) : isLoading ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-secondary px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
              <Loader2 className="h-3 w-3 animate-spin text-accent" />
              Summarizing...
            </span>
          ) : null}
        </div>

        {!hasSummary && !isLoading && aboutRole?.trim() && (
          <button
            type="button"
            onClick={() => void generateSummary()}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-accent px-3.5 py-1 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Summarize
          </button>
        )}
      </div>

      {isLoading && !hasSummary ? (
        <div className="space-y-2.5 py-1" aria-busy="true">
          <div className="h-3.5 w-full animate-pulse rounded-full bg-surface-secondary" />
          <div className="h-3.5 w-11/12 animate-pulse rounded-full bg-surface-secondary" />
          <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-surface-secondary" />
          <p className="pt-1 text-xs text-text-muted">
            Summarizing this role into key points...
          </p>
        </div>
      ) : hasSummary ? (
        <div className="space-y-5">
          {summaryState && (
            <p className="text-sm leading-6 text-text-primary">{summaryState}</p>
          )}

          {primarySections.length > 0 && (
            <div
              className={`grid grid-cols-1 gap-5 ${
                primarySections.length === 2 ? "sm:grid-cols-2" : ""
              }`}
            >
              {primarySections.map((section) => (
                <BulletList key={section.title} section={section} />
              ))}
            </div>
          )}

          {secondarySections.length > 0 && (
            <div
              className={`grid grid-cols-1 gap-5 border-t border-border pt-4 ${
                secondarySections.length === 2 ? "sm:grid-cols-2" : ""
              }`}
            >
              {secondarySections.map((section) => (
                <BulletList key={section.title} section={section} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {error && <p className="text-xs text-error">{error}</p>}
          <p className="line-clamp-4 whitespace-pre-line text-sm leading-6 text-text-secondary">
            {aboutRole
              ? cleanLegacyText(aboutRole)
              : "No job description saved."}
          </p>
        </div>
      )}

      {aboutRole?.trim() && (
        <details className="group mt-5 border-t border-border pt-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary [&::-webkit-details-marker]:hidden">
            <span>Read original full description</span>
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </summary>

          <p className="mt-3 whitespace-pre-line text-xs leading-6 text-text-secondary">
            {cleanLegacyText(aboutRole)}
          </p>

          {showFullLink && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-4 py-3">
              <p className="text-xs text-text-secondary">
                Adzuna returns a short preview snippet for this listing. Open
                the original posting to read the full description.
              </p>
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-secondary"
              >
                View Full Job Post
                <ExternalLink className="h-3.5 w-3.5 text-text-muted" />
              </a>
            </div>
          )}
        </details>
      )}
    </section>
  );
}
