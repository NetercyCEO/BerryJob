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
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold leading-6 text-text-primary">
            Resume (PDF)
          </h2>
          <p className="mt-0.5 text-sm text-text-secondary">
            Upload your resume PDF to auto-fill your profile with AI, or
            generate a clean PDF directly from your details.
          </p>
        </div>

        {hasResume && (
          <a
            href="/api/resume/download?type=base"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            <FileText className="h-3.5 w-3.5 text-accent" />
            View Current PDF
            <ExternalLink className="h-3 w-3 text-text-muted" />
          </a>
        )}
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
        className={`mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          isDragging
            ? "border-accent bg-accent-muted"
            : "border-border bg-surface-secondary"
        }`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface shadow-card">
          {isUploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-accent" />
          ) : (
            <UploadCloud className="h-5 w-5 text-accent" />
          )}
        </div>
        <p className="mt-3 text-sm font-medium text-text-primary">
          {fileName
            ? `Uploaded: ${fileName}`
            : existingResumeUrl
              ? "Resume on file — drop a new PDF to replace it"
              : "Click to upload or drag and drop"}
        </p>
        <p className="mt-1 text-xs text-text-muted">PDF only · Maximum 2MB</p>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <button
          type="button"
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className="mt-4 inline-flex min-h-9 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
        >
          Select Resume
        </button>

        {uploadError && (
          <p className="mt-3 text-sm text-error">{uploadError}</p>
        )}
        {uploadSuccess && (
          <p className="mt-3 text-sm text-success">
            Resume uploaded! Click &ldquo;Auto-fill Profile from Resume&rdquo;
            below to fill in your details automatically.
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        {hasResume && (
          <button
            type="button"
            disabled={isExtracting}
            onClick={handleAutoFill}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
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
        )}

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleGenerate}
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
        >
          {isGenerating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileText className="h-4 w-4 text-accent" />
          )}
          Generate Base Resume PDF
        </button>
      </div>

      {extractError && (
        <p className="mt-2 text-sm text-error">{extractError}</p>
      )}
      {extractSuccess && (
        <p className="mt-2 text-sm text-success">
          Profile auto-filled from your resume! Review your details below.
        </p>
      )}
      {generateError && (
        <p className="mt-2 text-sm text-error">{generateError}</p>
      )}
      {generateSuccess && (
        <p className="mt-2 text-sm text-success">
          Base resume PDF generated and saved.
        </p>
      )}
    </section>
  );
}
