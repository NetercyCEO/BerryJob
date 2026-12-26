"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Sparkles,
} from "lucide-react";

import { saveCoverLetter } from "@/actions/jobs";
import { notifyGeminiUsageUpdated } from "@/components/layout/GeminiUsageBar";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";

type Props = {
  jobId: string;
  company: string;
  isTailored: boolean;
  tailoredMatchScore: number | null;
  initialCoverLetter: string | null;
};

export function TailorResumeCard({
  jobId,
  isTailored,
  tailoredMatchScore,
  initialCoverLetter,
}: Props) {
  const router = useRouter();
  const [coverLetter, setCoverLetter] = useState(initialCoverLetter ?? "");
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [tailorError, setTailorError] = useState<string | null>(null);
  const [isTailoring, startTailorTransition] = useTransition();
  const [isSavingLetter, startSaveTransition] = useTransition();

  function handleGenerateTailored() {
    setTailorError(null);

    startTailorTransition(async () => {
      try {
        const res = await fetch("/api/resume/tailor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId }),
        });
        const json = (await res.json()) as {
          success: boolean;
          error?: string;
          data?: { coverLetter?: string };
        };

        if (!res.ok || !json.success) {
          const errMsg = json.error ?? "Failed to generate tailored resume.";
          setTailorError(errMsg);
          showToast({ message: errMsg, tone: "error" });
          notifyGeminiUsageUpdated();
          return;
        }

        if (json.data?.coverLetter) {
          setCoverLetter(json.data.coverLetter);
        }

        notifyGeminiUsageUpdated();
        showToast({
          message: "Tailored resume & cover letter ready",
          tone: "success",
        });
        window.open(
          `/api/resume/download?type=tailored&jobId=${jobId}`,
          "_blank",
        );
        router.refresh();
      } catch {
        const errMsg = "Network error. Please try again.";
        setTailorError(errMsg);
        showToast({ message: errMsg, tone: "error" });
      }
    });
  }

  function handleSaveLetter() {
    startSaveTransition(async () => {
      const res = await saveCoverLetter(jobId, coverLetter);
      if (res.success) {
        showToast({ message: "Cover letter saved", tone: "success" });
      } else {
        showToast({
          message: res.error ?? "Failed to save cover letter.",
          tone: "error",
        });
      }
    });
  }

  async function handleCopyLetter() {
    if (!coverLetter.trim()) return;
    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopiedLetter(true);
      showToast({ message: "Cover letter copied", tone: "success" });
      window.setTimeout(() => setCopiedLetter(false), 2000);
    } catch {
      showToast({ message: "Clipboard unavailable", tone: "error" });
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-tertiary text-text-secondary">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-text-primary">
              Tailored Resume &amp; Cover Letter
            </h2>
          </div>
        </div>

        {isTailored && (
          <span className="inline-flex items-center rounded-full bg-accent-light px-3 py-1 text-xs font-medium text-accent">
            Tailored
            {tailoredMatchScore != null ? ` · ${tailoredMatchScore}%` : ""}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        <HapticBox
          overlayClassName="rounded-full"
          disabled={isTailoring}
          onTap={() => {
            triggerNavFeedback();
            handleGenerateTailored();
          }}
        >
          <button
            type="button"
            disabled={isTailoring}
            onClick={() => {
              triggerNavFeedback();
              handleGenerateTailored();
            }}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
          >
            {isTailoring ? (
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
            ) : (
              <Sparkles className="h-4 w-4 text-text-secondary" />
            )}
            {isTailored
              ? "Regenerate Tailored CV & Letter"
              : "Tailor Resume & Cover Letter"}
          </button>
        </HapticBox>

        {isTailored && (
          <HapticBox
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              window.open(
                `/api/resume/download?type=tailored&jobId=${jobId}`,
                "_blank",
                "noopener,noreferrer",
              );
            }}
          >
            <a
              href={`/api/resume/download?type=tailored&jobId=${jobId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
            >
              View Tailored PDF
              <ExternalLink className="h-3.5 w-3.5 text-text-muted" />
            </a>
          </HapticBox>
        )}
      </div>

      {tailorError && (
        <p className="mt-3 text-xs text-error" role="alert">
          {tailorError}
        </p>
      )}

      <div className="mt-6 border-t border-border pt-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="cover-letter-textarea"
            className="text-xs font-medium uppercase tracking-wide text-text-secondary"
          >
            Cover Letter
          </label>
          <div className="flex items-center gap-2">
            {coverLetter.trim() && (
              <HapticBox
                overlayClassName="rounded-full"
                onTap={() => {
                  triggerNavFeedback();
                  void handleCopyLetter();
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerNavFeedback();
                    void handleCopyLetter();
                  }}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
                >
                  {copiedLetter ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-text-secondary" />
                      Copy
                    </>
                  )}
                </button>
              </HapticBox>
            )}

            <HapticBox
              overlayClassName="rounded-full"
              disabled={isSavingLetter}
              onTap={() => {
                triggerNavFeedback();
                handleSaveLetter();
              }}
            >
              <button
                type="button"
                disabled={isSavingLetter}
                onClick={() => {
                  triggerNavFeedback();
                  handleSaveLetter();
                }}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3.5 py-1 text-xs font-medium text-text-primary transition-colors hover:bg-surface disabled:opacity-60"
              >
                {isSavingLetter && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Save Letter
              </button>
            </HapticBox>
          </div>
        </div>

        <textarea
          id="cover-letter-textarea"
          rows={8}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Click 'Tailor Resume & Cover Letter' above to generate a custom cover letter for this role."
          className="block w-full min-w-0 max-w-full resize-none rounded-xl border border-border bg-surface-secondary px-4 py-3 text-sm leading-6 text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>
    </section>
  );
}
