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

type Props = {
  existingResumeUrl: string | null;
};

export function ResumeSection({ existingResumeUrl }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [isUploading, startUploadTransition] = useTransition();

  const [extractError, setExtractError] = useState<string | null>(null);
  const [extractSuccess, setExtractSuccess] = useState(false);
  const [isExtracting, startExtractTransition] = useTransition();

  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generateSuccess, setGenerateSuccess] = useState(false);
  const [isGenerating, startGenerateTransition] = useTransition();

  const hasResume = Boolean(existingResumeUrl || fileName);

  function handleFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploadSuccess(false);
    setExtractError(null);
    setExtractSuccess(false);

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
      setUploadSuccess(true);
      router.refresh();
    });
  }

  function handleAutoFill() {
    setExtractError(null);
    setExtractSuccess(false);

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

        setExtractSuccess(true);
        notifyGeminiUsageUpdated();
        router.refresh();
      } catch {
        setExtractError("Network error. Please try again.");
      }
    });
  }

  function handleGenerate() {
    setGenerateError(null);
    setGenerateSuccess(false);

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

        setGenerateSuccess(true);
        setFileName("resume.pdf");
        notifyGeminiUsageUpdated();
        window.open("/api/resume/download?type=base", "_blank");
      } catch {
        setGenerateError("Network error. Please try again.");
      }
    });
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold leading-6 text-text-primary">
            Your CV
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasResume && (
            <a
              href="/api/resume/download?type=base"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
            >
              <FileText className="h-3.5 w-3.5 text-accent" />
              View PDF
              <ExternalLink className="h-3 w-3 text-text-muted" />
            </a>
          )}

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
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface hover:text-text-primary disabled:opacity-60"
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
          {fileName
            ? `Uploaded: ${fileName}`
            : existingResumeUrl
              ? "Resume on file — drop a new PDF to replace it"
              : "Click to upload or drag and drop"}
        </p>
        <p className="mt-0.5 text-xs text-text-muted">
          PDF only · Maximum 2MB
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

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
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-9 items-center justify-center rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
          >
            {hasResume ? "Replace PDF" : "Select PDF"}
          </button>
        </HapticBox>

        {uploadError && (
          <p className="mt-3 text-sm text-error">{uploadError}</p>
        )}
        {uploadSuccess && (
          <p className="mt-3 text-sm text-success">
            Resume uploaded! Tap &ldquo;Auto-fill Profile from Resume&rdquo;
            below.
          </p>
        )}
      </div>

      {hasResume && (
        <HapticBox
          className="relative mt-4 block w-full"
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
            onClick={handleAutoFill}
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
                Auto-fill Profile from Resume
              </>
            )}
          </button>
        </HapticBox>
      )}

      {extractError && (
        <p className="mt-2.5 text-sm text-error">{extractError}</p>
      )}
      {extractSuccess && (
        <p className="mt-2.5 text-sm text-success">
          Profile auto-filled from your resume! Review your essentials below.
        </p>
      )}
      {generateError && (
        <p className="mt-2.5 text-sm text-error">{generateError}</p>
      )}
      {generateSuccess && (
        <p className="mt-2.5 text-sm text-success">
          Base resume PDF generated and saved.
        </p>
      )}
    </section>
  );
}
