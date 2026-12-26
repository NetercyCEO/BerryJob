"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, MapPin, Search, SlidersHorizontal, X } from "lucide-react";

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
  errorMessage: string | null;
};

const SEARCH_STEPS = [
  "Finding roles",
  "Checking openings",
  "Scoring your match",
] as const;

export function SearchControls({
  defaultJobTitle,
  defaultLocation,
  defaultInternshipOnly,
  defaultMboOnly,
  suggestedTitles,
  onSearch,
  isSearching,
  errorMessage,
}: Props) {
  const desktopFormRef = useRef<HTMLFormElement>(null);
  const mobileFormRef = useRef<HTMLFormElement>(null);
  const [jobTitle, setJobTitle] = useState(defaultJobTitle);
  const [location, setLocation] = useState(defaultLocation);
  const [internshipOnly, setInternshipOnly] = useState(defaultInternshipOnly);
  const [mboOnly, setMboOnly] = useState(defaultMboOnly);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!isSearching) return;

    const stepOneTimer = window.setTimeout(() => setActiveStep(1), 2200);
    const stepTwoTimer = window.setTimeout(() => setActiveStep(2), 4800);

    return () => {
      window.clearTimeout(stepOneTimer);
      window.clearTimeout(stepTwoTimer);
    };
  }, [isSearching]);

  useEffect(() => {
    if (!isSheetOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSheetOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSheetOpen]);

  function submitSearch() {
    if (!jobTitle.trim() || isSearching) return;
    triggerNavFeedback();
    setActiveStep(0);
    setIsSheetOpen(false);
    onSearch({
      jobTitle: jobTitle.trim(),
      location: location.trim(),
      internshipOnly,
      mboOnly,
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitSearch();
  }

  const activeToggleCount = (internshipOnly ? 1 : 0) + (mboOnly ? 1 : 0);

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="page-title">Find Jobs</h1>
      </div>

      {/* Mobile collapsed search pill */}
      <div className="md:hidden">
        <HapticBox
          className="relative block w-full"
          overlayClassName="rounded-full"
          onTap={() => {
            triggerNavFeedback();
            setIsSheetOpen(true);
          }}
        >
          <button
            type="button"
            onClick={() => {
              triggerNavFeedback();
              setIsSheetOpen(true);
            }}
            aria-label="Open job search"
            className="flex w-full items-center gap-3 rounded-full border border-border bg-surface px-4 py-3 text-left shadow-card transition-colors active:bg-surface-secondary"
          >
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent-muted text-accent">
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm">
              <span className="font-medium text-text-primary">
                {jobTitle.trim() || "Search Dutch roles"}
              </span>
              <span className="mx-1.5 text-text-muted">·</span>
              <span className="text-text-secondary">
                {location.trim() || "Netherlands"}
              </span>
            </span>
            <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-border bg-surface-secondary text-text-secondary">
              {activeToggleCount > 0 ? (
                <span className="text-xs font-semibold text-accent">
                  {activeToggleCount}
                </span>
              ) : (
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
          </button>
        </HapticBox>
      </div>

      {/* Mobile search bottom sheet */}
      {isSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Search Dutch roles"
        >
          <button
            type="button"
            aria-label="Close search sheet"
            onClick={() => setIsSheetOpen(false)}
            className="absolute inset-0 bg-overlay/50 backdrop-blur-xs"
          />

          <div className="animate-fg-fade relative z-10 w-full rounded-t-3xl border-t border-border bg-surface px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3 shadow-card">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-muted" />

            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-text-darkest">
                Search roles
              </h2>
              <HapticBox
                overlayClassName="rounded-full"
                onTap={() => {
                  triggerNavFeedback();
                  setIsSheetOpen(false);
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerNavFeedback();
                    setIsSheetOpen(false);
                  }}
                  aria-label="Close search"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-secondary text-text-secondary transition-colors hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </HapticBox>
            </div>

            <form
              ref={mobileFormRef}
              onSubmit={handleSubmit}
              className="space-y-3.5"
            >
              <div className="relative">
                <label htmlFor="mobile-search-role" className="sr-only">
                  Role or job title
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="mobile-search-role"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Role (e.g. Marketing Stage)"
                  className="w-full rounded-2xl border border-border bg-surface-secondary py-3 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              <div className="relative">
                <label htmlFor="mobile-search-city" className="sr-only">
                  City in the Netherlands
                </label>
                <MapPin
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="mobile-search-city"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City (e.g. Amsterdam, Utrecht)"
                  className="w-full rounded-2xl border border-border bg-surface-secondary py-3 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-1 focus:ring-accent"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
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
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      internshipOnly
                        ? "border-accent/40 bg-accent-light text-accent"
                        : "border-border bg-surface-secondary text-text-secondary"
                    }`}
                  >
                    {internshipOnly && <Check className="h-3.5 w-3.5" />}
                    Internship (Stage)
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
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      mboOnly
                        ? "border-accent/40 bg-accent-light text-accent"
                        : "border-border bg-surface-secondary text-text-secondary"
                    }`}
                  >
                    {mboOnly && <Check className="h-3.5 w-3.5" />}
                    Accepts MBO
                  </button>
                </HapticBox>
              </div>

              {suggestedTitles.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-xs text-text-muted">From your CV</p>
                  <div className="flex flex-wrap gap-1.5">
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
                          className="rounded-full border border-border bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-accent/30 hover:bg-accent-muted hover:text-accent"
                        >
                          {title}
                        </button>
                      </HapticBox>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2">
                <HapticBox
                  className="relative block w-full"
                  overlayClassName="rounded-full"
                  disabled={isSearching || !jobTitle.trim()}
                  onTap={() => mobileFormRef.current?.requestSubmit()}
                >
                  <button
                    type="submit"
                    disabled={isSearching || !jobTitle.trim()}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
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
            </form>
          </div>
        </div>
      )}

      {/* Desktop Airbnb-style segmented search bar */}
      <form
        ref={desktopFormRef}
        onSubmit={handleSubmit}
        className="hidden space-y-3 md:block"
      >
        <div className="flex items-center rounded-full border border-border bg-surface p-1.5 shadow-card transition-colors focus-within:border-accent/50">
          <div className="relative flex flex-[1.35] items-center">
            <label htmlFor="search-job-title" className="sr-only">
              What role?
            </label>
            <Search
              className="pointer-events-none absolute left-4 h-4 w-4 text-text-muted"
              aria-hidden="true"
            />
            <input
              id="search-job-title"
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="What role? e.g. Marketing Stage"
              className="w-full rounded-full bg-transparent py-2.5 pl-11 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
            />
          </div>

          <span
            className="h-7 w-px flex-shrink-0 bg-border"
            aria-hidden="true"
          />

          <div className="relative flex flex-1 items-center">
            <label htmlFor="search-location" className="sr-only">
              City (optional)
            </label>
            <MapPin
              className="pointer-events-none absolute left-4 h-4 w-4 text-text-muted"
              aria-hidden="true"
            />
            <input
              id="search-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City (optional)"
              className="w-full rounded-full bg-transparent py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
            />
          </div>

          <HapticBox
            className="relative flex-shrink-0"
            overlayClassName="rounded-full"
            disabled={isSearching || !jobTitle.trim()}
            onTap={() => desktopFormRef.current?.requestSubmit()}
          >
            <button
              type="submit"
              disabled={isSearching || !jobTitle.trim()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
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

        {/* Quiet row below: Stage/MBO toggles + CV chips */}
        <div className="flex flex-wrap items-center gap-2 px-1">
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
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                internshipOnly
                  ? "border-accent/40 bg-accent-light text-accent"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
              }`}
            >
              {internshipOnly && <Check className="h-3.5 w-3.5" />}
              Internship (Stage)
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
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                mboOnly
                  ? "border-accent/40 bg-accent-light text-accent"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
              }`}
            >
              {mboOnly && <Check className="h-3.5 w-3.5" />}
              Accepts MBO
            </button>
          </HapticBox>

          {suggestedTitles.length > 0 && (
            <>
              <span
                className="mx-1 h-4 w-px bg-border"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center gap-1.5">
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
                      className="rounded-full bg-surface-tertiary px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-accent-muted hover:text-accent"
                    >
                      {title}
                    </button>
                  </HapticBox>
                ))}
              </div>
            </>
          )}
        </div>
      </form>

      {/* Calm 3-step inline search progress */}
      {isSearching && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fg-fade flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3 shadow-card sm:gap-4"
        >
          {SEARCH_STEPS.map((label, idx) => {
            const isComplete = idx < activeStep;
            const isCurrent = idx === activeStep;
            return (
              <div key={label} className="flex items-center gap-2">
                {idx > 0 && (
                  <span
                    className="hidden h-px w-4 bg-border sm:inline-block"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                    isComplete
                      ? "bg-accent text-accent-foreground"
                      : isCurrent
                        ? "bg-accent-light text-accent"
                        : "bg-surface-tertiary text-text-muted"
                  }`}
                >
                  {isComplete ? (
                    <Check className="h-3 w-3" />
                  ) : isCurrent ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-text-muted" />
                  )}
                </span>
                <span
                  className={`text-xs transition-colors ${
                    isCurrent
                      ? "font-medium text-text-primary"
                      : isComplete
                        ? "font-medium text-text-secondary"
                        : "text-text-muted"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {errorMessage && (
        <p className="px-1 text-xs text-error" role="alert">
          {errorMessage}
        </p>
      )}
    </section>
  );
}
