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
import { CopyMusePromptButton } from "@/components/job-details/CopyMusePromptButton";

type Props = {
  jobId: string;
  company: string;
  title: string;
  isTailored: boolean;
  tailoredMatchScore: number | null;
  initialCoverLetter: string | null;
};

export function TailorResumeCard({
  jobId,
  company,
  title,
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

  const tailorPrompt = `Use my NikooJob MCP connector: call get_profile_and_resume and list_jobs (find jobId="${jobId}" — ${title} at ${company}). Write a tailored professional summary, achievement-focused work_experience bullets, a concise tailored cover_letter, and an updated tailored_match_score. Then call generate_resume_pdf with jobId="${jobId}", summary, work_experience, cover_letter, and tailored_match_score.`;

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
        };

        if (!res.ok || !json.success) {
          setTailorError(json.error ?? "Failed to generate tailored resume.");
          return;
        }

        setTailorSuccess(true);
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
            <p className="text-xs text-text-muted">
              Create a role-specific PDF resume and cover letter for {company}
            </p>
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
          {isTailored ? "Regenerate Tailored PDF" : "Generate Tailored PDF"}
        </button>

        <CopyMusePromptButton
          label="Copy Deep Tailor Prompt for Muse"
          prompt={tailorPrompt}
        />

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
          Tailored resume PDF generated and saved.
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
          placeholder="Click 'Generate Tailored PDF' for a starter draft, or copy the Muse prompt for a fully customized cover letter."
          className="w-full rounded-xl border border-border bg-surface-secondary px-4 py-3 text-sm leading-6 text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />
        {saveMsg && <p className="mt-2 text-xs text-success">{saveMsg}</p>}
      </div>
    </section>
  );
}
