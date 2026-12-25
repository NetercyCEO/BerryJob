"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ComponentType } from "react";
import {
  Building2,
  CircleHelp,
  Code2,
  Compass,
  Lightbulb,
  ListChecks,
  Loader2,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { notifyGeminiUsageUpdated } from "@/components/layout/GeminiUsageBar";
import type { CompanyResearchDossier } from "@/types";

type Props = {
  company: string;
  jobId: string;
  research: CompanyResearchDossier | null;
};

type SectionProps = {
  title: string;
  items: string[];
  icon: ComponentType<{ className?: string }>;
  variant?: "accent" | "success" | "info";
};

function getIconClasses(variant: SectionProps["variant"]): string {
  if (variant === "success") return "bg-success-lightest text-success";
  if (variant === "info") return "bg-info-lightest text-info-medium";
  return "bg-accent-muted text-accent";
}

function ResearchList({ title, items, icon: Icon, variant }: SectionProps) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-surface-secondary p-4">
      <div className="mb-3 flex items-center gap-2">
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-lg ${getIconClasses(variant)}`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      </div>
      <ul className="space-y-2 text-sm leading-6 text-text-primary">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-text-muted" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CompanyResearch({ company, jobId, research }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isResearching, startTransition] = useTransition();

  function handleResearch() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}/research`, {
          method: "POST",
        });
        const json = (await res.json()) as {
          success: boolean;
          error?: string;
        };

        if (!res.ok || !json.success) {
          setError(json.error ?? "Company research failed. Please try again.");
          notifyGeminiUsageUpdated();
          return;
        }

        notifyGeminiUsageUpdated();
        router.refresh();
      } catch {
        setError("Network error. Please try again.");
      }
    });
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-muted text-accent">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Company Research Dossier
            </h2>
            <p className="text-xs text-text-muted">
              9-field briefing synthesized from {company}&apos;s public pages
              and your profile
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isResearching}
          onClick={handleResearch}
          className={
            research
              ? "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
              : "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          }
        >
          {isResearching ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Researching company...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              {research ? "Refresh Research" : "Research Company"}
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="border-b border-border bg-surface-secondary px-6 py-3 text-sm text-error">
          {error}
        </div>
      )}

      {!research ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-secondary text-text-muted">
            <Sparkles className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm font-medium text-text-primary">
            No research dossier saved yet
          </p>
          <p className="mt-1 max-w-md text-xs leading-5 text-text-muted">
            Click &ldquo;Research Company&rdquo; to analyze {company}&apos;s
            public website and generate a personalized 9-field briefing right
            here.
          </p>
        </div>
      ) : (
        <div className="space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface-secondary p-4">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-info-lightest text-info-medium">
                  <Compass className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-text-primary">
                  Company Overview
                </h3>
              </div>
              <p className="text-sm leading-6 text-text-primary">
                {research.companyOverview}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface-secondary p-4">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-muted text-accent">
                  <Lightbulb className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-text-primary">
                  Why This Role
                </h3>
              </div>
              <p className="text-sm leading-6 text-text-primary">
                {research.whyThisRole}
              </p>
            </div>
          </div>

          {research.techStack.length > 0 && (
            <div className="rounded-xl border border-border bg-surface-secondary p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-info-lightest text-info-medium">
                  <Code2 className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-text-primary">
                  Tech Stack
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {research.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-accent-muted px-3 py-1 text-xs font-medium text-accent"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <ResearchList
              title="Your Edge"
              items={research.yourEdge}
              icon={ShieldCheck}
              variant="success"
            />
            <ResearchList
              title="Gaps to Address"
              items={research.gapsToAddress}
              icon={ListChecks}
              variant="accent"
            />
            <ResearchList
              title="Culture"
              items={research.culture}
              icon={Users}
              variant="info"
            />
            <ResearchList
              title="Smart Questions"
              items={research.smartQuestions}
              icon={CircleHelp}
              variant="accent"
            />
          </div>

          <ResearchList
            title="Interview Prep"
            items={research.interviewPrep}
            icon={MessageSquareText}
            variant="success"
          />

          {research.sources.length > 0 && (
            <div className="border-t border-border pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
                Sources
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {research.sources.map((src) => (
                  <a
                    key={src}
                    href={src}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all text-xs text-text-secondary underline underline-offset-2 hover:text-text-primary"
                  >
                    {src}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
