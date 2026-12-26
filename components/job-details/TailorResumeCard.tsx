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
  const [tailorSuccess, setTailorSuccess] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [isTailoring, startTailorTransition] = useTransition();
  const [isSavingLetter, startSaveTransition] = useTransition();

  function handleGenerateTailored() {
    setTailorError(null);
    setTailorSuccess(false);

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
          setTailorError(json.error ?? "Failed to generate tailored resume.");
          notifyGeminiUsageUpdated();
          return;
        }

        if (json.data?.coverLetter) {
          setCoverLetter(json.data.coverLetter);
        }

        setTailorSuccess(true);
        notifyGeminiUsageUpdated();
        window.open(
          `/api/resume/download?type=tailored&jobId=${jobId}`,
          "_blank",
        );
        router.refresh();
      } catch {
        setTailorError("Network error. Please try again.");
      }
    });
  }

  function handleSaveLetter() {
    setSaveMsg(null);
    startSaveTransition(async () => {
      const res = await saveCoverLetter(jobId, coverLetter);
      if (res.success) {
        setSaveMsg("Cover letter saved.");
        setTimeout(() => setSaveMsg(null), 2000);
      } else {
        setSaveMsg(res.error ?? "Failed to save cover letter.");
      }
    });
  }

  async function handleCopyLetter() {
    if (!coverLetter.trim()) return;
    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-muted text-accent">
            <FileText className="h-5 w-5" />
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

      <div className="mt-5 flex flex-wrap gap-3">
        <HapticBox
          overlayClassName="rounded-lg"
          disabled={isTailoring}
          onTap={() => {
            triggerNavFeedback();
            handleGenerateTailored();
          }}
        >
          <button
            type="button"
            disabled={isTailoring}
            onClick={handleGenerateTailored}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isTailoring ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {isTailored
              ? "Regenerate Tailored CV & Letter"
              : "Tailor Resume & Cover Letter"}
          </button>
        </HapticBox>

        {isTailored && (
          <a
            href={`/api/resume/download?type=tailored&jobId=${jobId}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            View Tailored PDF
            <ExternalLink className="h-3.5 w-3.5 text-text-muted" />
          </a>
        )}
      </div>

      {tailorError && (
        <p className="mt-3 text-sm text-error">{tailorError}</p>
      )}
      {tailorSuccess && (
        <p className="mt-3 text-sm text-success">
          Tailored resume PDF and cover letter generated and saved.
        </p>
      )}

      <div className="mt-6 border-t border-border pt-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="cover-letter-textarea"
            className="text-xs font-medium uppercase tracking-wide text-text-secondary"
          >
            Cover Letter
          </label>
          <div className="flex items-center gap-2">
            {coverLetter.trim() && (
              <button
                type="button"
                onClick={handleCopyLetter}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-primary hover:bg-surface-secondary"
              >
                {copiedLetter ? (
                  <>
                    <Check className="h-3 w-3 text-success" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              disabled={isSavingLetter}
              onClick={handleSaveLetter}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-primary hover:bg-surface disabled:opacity-60"
            >
              {isSavingLetter && <Loader2 className="h-3 w-3 animate-spin" />}
              Save Letter
            </button>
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
        {saveMsg && <p className="mt-2 text-xs text-success">{saveMsg}</p>}
      </div>
    </section>
  );
}
