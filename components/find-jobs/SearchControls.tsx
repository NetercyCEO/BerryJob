"use client";

import { useRef, useState } from "react";
import { Loader2, Search, Sparkles } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";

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
  const formRef = useRef<HTMLFormElement>(null);
  const [jobTitle, setJobTitle] = useState(defaultJobTitle);
  const [location, setLocation] = useState(defaultLocation);
  const [internshipOnly, setInternshipOnly] = useState(defaultInternshipOnly);
  const [mboOnly, setMboOnly] = useState(defaultMboOnly);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!jobTitle.trim()) return;
    triggerNavFeedback();
    onSearch({
      jobTitle: jobTitle.trim(),
      location: location.trim(),
      internshipOnly,
      mboOnly,
    });
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
      <div className="mb-3 sm:mb-4">
        <h1 className="font-display text-2xl font-medium tracking-[-0.02em] text-text-darkest sm:text-4xl">
          Find Jobs
        </h1>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.35fr_1fr_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <input
              id="search-job-title"
              aria-label="What role?"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="What role? e.g. Marketing Stage"
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <input
            id="search-location"
            aria-label="City (optional)"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City (optional)"
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />

          <HapticBox
            className="relative block w-full sm:w-auto"
            overlayClassName="rounded-full"
            disabled={isSearching || !jobTitle.trim()}
            onTap={() => formRef.current?.requestSubmit()}
          >
            <button
              type="submit"
              disabled={isSearching || !jobTitle.trim()}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
            >
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Find Jobs
            </button>
          </HapticBox>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <HapticBox
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              setInternshipOnly((prev) => !prev);
            }}
          >
            <button
              type="button"
              aria-pressed={internshipOnly}
              onClick={() => {
                triggerNavFeedback();
                setInternshipOnly((prev) => !prev);
              }}
              className={`inline-flex min-h-8 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                internshipOnly
                  ? "border-accent/40 bg-accent-light text-accent"
                  : "border-border bg-surface-secondary text-text-secondary hover:text-text-primary"
              }`}
            >
              {internshipOnly ? "✓ " : ""}Internship (Stage)
            </button>
          </HapticBox>

          <HapticBox
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              setMboOnly((prev) => !prev);
            }}
          >
            <button
              type="button"
              aria-pressed={mboOnly}
              onClick={() => {
                triggerNavFeedback();
                setMboOnly((prev) => !prev);
              }}
              className={`inline-flex min-h-8 items-center rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                mboOnly
                  ? "border-accent/40 bg-accent-light text-accent"
                  : "border-border bg-surface-secondary text-text-secondary hover:text-text-primary"
              }`}
            >
              {mboOnly ? "✓ " : ""}Accepts MBO
            </button>
          </HapticBox>

          {suggestedTitles.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pl-1">
              <span className="text-xs text-text-muted">From your CV:</span>
              {suggestedTitles.slice(0, 3).map((title) => (
                <HapticBox
                  key={title}
                  overlayClassName="rounded-full"
                  onTap={() => {
                    triggerNavFeedback();
                    setJobTitle(title);
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      triggerNavFeedback();
                      setJobTitle(title);
                    }}
                    className="rounded-full bg-accent-muted px-2.5 py-1 text-xs font-medium text-accent transition-opacity hover:opacity-80"
                  >
                    {title}
                  </button>
                </HapticBox>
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
