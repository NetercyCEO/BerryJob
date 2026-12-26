"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  ExternalLink,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
} from "lucide-react";

import { uploadResume } from "@/actions/profile";
import { notifyGeminiUsageUpdated } from "@/components/layout/GeminiUsageBar";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";

type Props = {
  existingResumeUrl: string | null;
};

export function ResumeSection({ existingResumeUrl }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, startUploadTransition] = useTransition();

  const [extractError, setExtractError] = useState<string | null>(null);
  const [isExtracting, startExtractTransition] = useTransition();

  const [generateError, setGenerateError] = useState<string | null>(null);
  const [isGenerating, startGenerateTransition] = useTransition();

  const hasResume = Boolean(existingResumeUrl || fileName);

  function handleFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setExtractError(null);

    if (file.type !== "application/pdf") {
      setUploadError("Please select a PDF file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("File must be under 2MB.");
      return;
    }

    const formData = new FormData();
    formData.set("resume", file);

    startUploadTransition(async () => {
      const result = await uploadResume(formData);
      if (!result.success) {
        setUploadError(result.error ?? "Failed to upload resume.");
        return;
      }
      setFileName(file.name);
      showToast({ message: "CV uploaded", tone: "success" });
      router.refresh();
    });
  }

  function handleAutoFill() {
    setExtractError(null);

    startExtractTransition(async () => {
      try {
        const res = await fetch("/api/profile/extract", { method: "POST" });
        const json = (await res.json()) as {
          success: boolean;
          error?: string;
        };

        if (!res.ok || !json.success) {
          setExtractError(
            json.error ?? "Could not auto-fill profile from your resume.",
          );
          notifyGeminiUsageUpdated();
          return;
        }

        showToast({ message: "Profile filled from CV", tone: "success" });
        notifyGeminiUsageUpdated();
        router.refresh();
      } catch {
        setExtractError("Network error. Please try again.");
      }
    });
  }

  function handleGenerate() {
    setGenerateError(null);

    startGenerateTransition(async () => {
      try {
        const res = await fetch("/api/resume/generate", { method: "POST" });
        const json = (await res.json()) as {
          success: boolean;
          error?: string;
        };

        if (!res.ok || !json.success) {
          setGenerateError(json.error ?? "Failed to generate resume PDF.");
          notifyGeminiUsageUpdated();
          return;
        }

        setFileName("resume.pdf");
        showToast({ message: "PDF generated", tone: "success" });
        notifyGeminiUsageUpdated();
        window.open("/api/resume/download?type=base", "_blank");
      } catch {
        setGenerateError("Network error. Please try again.");
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:rounded-[22px] sm:p-6">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {hasResume ? (
        <>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 transition-colors ${
              isDragging
                ? "border-accent bg-accent-muted"
                : "border-border bg-surface-secondary"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {isUploading ? (
                <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin text-accent" />
              ) : (
                <FileText className="h-4 w-4 flex-shrink-0 text-accent" />
              )}
              <span className="truncate text-sm font-medium text-text-primary">
                {fileName ?? "resume.pdf"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href="/api/resume/download?type=base"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-primary transition-colors hover:bg-surface-tertiary"
              >
                View
                <ExternalLink className="h-3 w-3 text-text-muted" />
              </a>

              <HapticBox
                overlayClassName="rounded-full"
                disabled={isUploading}
                onTap={() => {
                  triggerNavFeedback();
                  inputRef.current?.click();
                }}
              >
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => {
                    triggerNavFeedback();
                    inputRef.current?.click();
                  }}
                  className="inline-flex min-h-8 items-center justify-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-primary transition-colors hover:bg-surface-tertiary disabled:opacity-60"
                >
                  Replace
                </button>
              </HapticBox>

              <HapticBox
                overlayClassName="rounded-full"
                disabled={isGenerating}
                onTap={() => {
                  triggerNavFeedback();
                  handleGenerate();
                }}
              >
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => {
                    triggerNavFeedback();
                    handleGenerate();
                  }}
                  className="inline-flex min-h-8 items-center gap-1 rounded-full border border-transparent px-2.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-border hover:bg-surface hover:text-text-primary disabled:opacity-60"
                >
                  {isGenerating && <Loader2 className="h-3 w-3 animate-spin" />}
                  Generate PDF
                </button>
              </HapticBox>
            </div>
          </div>

          <HapticBox
            className="relative mt-3.5 block w-full"
            overlayClassName="rounded-full"
            disabled={isExtracting}
            onTap={() => {
              triggerNavFeedback();
              handleAutoFill();
            }}
          >
            <button
              type="button"
              disabled={isExtracting}
              onClick={() => {
                triggerNavFeedback();
                handleAutoFill();
              }}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isExtracting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Extracting profile...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Auto-fill from CV
                </>
              )}
            </button>
          </HapticBox>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold leading-6 text-text-primary">
              Your CV
            </h2>

            <HapticBox
              overlayClassName="rounded-full"
              disabled={isGenerating}
              onTap={() => {
                triggerNavFeedback();
                handleGenerate();
              }}
            >
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  triggerNavFeedback();
                  handleGenerate();
                }}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-surface hover:text-text-primary disabled:opacity-60"
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileText className="h-3.5 w-3.5" />
                )}
                Generate PDF
              </button>
            </HapticBox>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-7 text-center transition-colors ${
              isDragging
                ? "border-accent bg-accent-muted"
                : "border-border bg-surface-secondary"
            }`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface shadow-card">
              {isUploading ? (
                <Loader2 className="h-5 w-5 animate-spin text-accent" />
              ) : (
                <UploadCloud className="h-5 w-5 text-accent" />
              )}
            </div>
            <p className="mt-2.5 text-sm font-medium text-text-primary">
              Click to upload or drag and drop
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              PDF only · Maximum 2MB
            </p>

            <HapticBox
              className="relative mt-3.5 inline-flex"
              overlayClassName="rounded-full"
              disabled={isUploading}
              onTap={() => {
                triggerNavFeedback();
                inputRef.current?.click();
              }}
            >
              <button
                type="button"
                disabled={isUploading}
                onClick={() => {
                  triggerNavFeedback();
                  inputRef.current?.click();
                }}
                className="inline-flex min-h-9 items-center justify-center rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
              >
                Select PDF
              </button>
            </HapticBox>
          </div>
        </>
      )}

      {uploadError && (
        <p className="mt-2.5 text-sm text-error">{uploadError}</p>
      )}
      {extractError && (
        <p className="mt-2.5 text-sm text-error">{extractError}</p>
      )}
      {generateError && (
        <p className="mt-2.5 text-sm text-error">{generateError}</p>
      )}
    </section>
  );
}
