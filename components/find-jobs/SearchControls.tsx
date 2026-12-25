"use client";

import { useState } from "react";
import { Check, ExternalLink, Loader2, Search, Sparkles } from "lucide-react";

type SearchPayload = {
  jobTitle: string;
  location: string;
  internshipOnly: boolean;
  mboOnly: boolean;
};

type Props = {
  defaultJobTitle: string;
  defaultLocation: string;
  defaultInternshipOnly: boolean;
  defaultMboOnly: boolean;
  suggestedTitles: string[];
  onSearch: (payload: SearchPayload) => void;
  isSearching: boolean;
  successMessage: string | null;
  errorMessage: string | null;
};

export function SearchControls({
  defaultJobTitle,
  defaultLocation,
  defaultInternshipOnly,
  defaultMboOnly,
  suggestedTitles,
  onSearch,
  isSearching,
  successMessage,
  errorMessage,
}: Props) {
  const [jobTitle, setJobTitle] = useState(defaultJobTitle);
  const [location, setLocation] = useState(defaultLocation);
  const [internshipOnly, setInternshipOnly] = useState(defaultInternshipOnly);
  const [mboOnly, setMboOnly] = useState(defaultMboOnly);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!jobTitle.trim()) return;
    onSearch({
      jobTitle: jobTitle.trim(),
      location: location.trim(),
      internshipOnly,
      mboOnly,
    });
  }

  function handleCopyMusePrompt() {
    const prompt = `Use my BerryJob MCP connector: call get_profile_and_resume, then call search_nl_jobs with jobTitle="${jobTitle.trim() || defaultJobTitle || "software developer"}", location="${location.trim()}", internshipOnly=${internshipOnly}, mboOnly=${mboOnly}. Score every job 0-100 against my profile, classify is_internship and accepts_mbo (yes/no/unknown with mbo_notes), and call save_scored_jobs to save them to BerryJob.`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(prompt).catch(() => {});
    }
    window.open("https://muse.ai/", "_blank", "noopener,noreferrer");
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 3500);
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">
            Find Jobs in the Netherlands
          </h1>
          <p className="text-xs text-text-muted">
            Job titles synced with your profile &amp; resume · Netherlands
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyMusePrompt}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
        >
          {copiedPrompt ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" />
              Opened Muse! Just paste
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Search with Muse
              <ExternalLink className="h-3 w-3 text-text-muted" />
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.2fr_1fr_auto]">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="search-job-title"
              className="text-xs font-medium uppercase tracking-wide text-text-secondary"
            >
              Job Title (Resume-Synced)
            </label>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                id="search-job-title"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Frontend Developer, IT Support"
                className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="search-location"
              className="text-xs font-medium uppercase tracking-wide text-text-secondary"
            >
              Location (Netherlands)
            </label>
            <input
              id="search-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Amsterdam, Utrecht, Rotterdam..."
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSearching || !jobTitle.trim()}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
            >
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Find Jobs
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary">
            <input
              type="checkbox"
              checked={internshipOnly}
              onChange={(e) => setInternshipOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-border accent-[var(--color-accent)]"
            />
            Internship (Stage) only
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary">
            <input
              type="checkbox"
              checked={mboOnly}
              onChange={(e) => setMboOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-border accent-[var(--color-accent)]"
            />
            Accepts MBO students
          </label>

          {suggestedTitles.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pl-1">
              <span className="text-xs text-text-muted">From profile:</span>
              {suggestedTitles.slice(0, 4).map((title) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => setJobTitle(title)}
                  className="rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-medium text-accent transition-opacity hover:opacity-80"
                >
                  {title}
                </button>
              ))}
            </div>
          )}
        </div>
      </form>

      {successMessage && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-success-light bg-success-lightest px-4 py-1.5 text-xs font-medium text-success-foreground">
          <Sparkles className="h-3.5 w-3.5" />
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <p className="mt-4 text-sm text-error">{errorMessage}</p>
      )}
    </div>
  );
}
