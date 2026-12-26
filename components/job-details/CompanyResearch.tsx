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
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";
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
};

function ResearchList({ title, items, icon: Icon }: SectionProps) {
  if (items.length === 0) return null;

  return (
    <div className="rounded-xl border border-border bg-surface-secondary p-4">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-tertiary text-text-secondary">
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
          const errMsg =
            json.error ?? "Company research failed. Please try again.";
          setError(errMsg);
          showToast({ message: errMsg, tone: "error" });
          notifyGeminiUsageUpdated();
          return;
        }

        notifyGeminiUsageUpdated();
        showToast({ message: "Company research ready", tone: "success" });
        router.refresh();
      } catch {
        const errMsg = "Network error. Please try again.";
        setError(errMsg);
        showToast({ message: errMsg, tone: "error" });
      }
    });
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <div
        className={`flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 ${
          research ? "border-b border-border" : ""
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-surface-tertiary text-text-secondary">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-text-primary">
              Company Research
            </h2>
            {!research && (
              <p className="mt-0.5 text-xs text-text-muted">
                Get culture notes, edge angles, and interview questions for{" "}
                {company}.
              </p>
            )}
          </div>
        </div>

        <HapticBox
          overlayClassName="rounded-full"
          disabled={isResearching}
          onTap={() => {
            triggerNavFeedback();
            handleResearch();
          }}
        >
          <button
            type="button"
            disabled={isResearching}
            onClick={() => {
              triggerNavFeedback();
              handleResearch();
            }}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
          >
            {isResearching ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />
                Researching...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-text-secondary" />
                {research ? "Refresh Research" : "Research Company"}
              </>
            )}
          </button>
        </HapticBox>
      </div>

      {error && (
        <div className="border-t border-border bg-surface-secondary px-5 py-3 text-xs text-error sm:px-6">
          {error}
        </div>
      )}

      {research && (
        <div className="space-y-5 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface-secondary p-4">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-tertiary text-text-secondary">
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
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-tertiary text-text-secondary">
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
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-tertiary text-text-secondary">
                  <Code2 className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-text-primary">
                  Tech Stack
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {research.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full bg-surface-tertiary px-3 py-1 text-xs font-medium text-text-secondary"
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
            />
            <ResearchList
              title="Gaps to Address"
              items={research.gapsToAddress}
              icon={ListChecks}
            />
            <ResearchList
              title="Culture"
              items={research.culture}
              icon={Users}
            />
            <ResearchList
              title="Smart Questions"
              items={research.smartQuestions}
              icon={CircleHelp}
            />
          </div>

          <ResearchList
            title="Interview Prep"
            items={research.interviewPrep}
            icon={MessageSquareText}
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
