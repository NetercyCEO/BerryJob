"use client";

import { useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";

export type MatchFilter = "all" | "high" | "low";
export type InternshipFilter = "all" | "internship" | "regular";
export type MboFilter = "all" | "yes" | "unknown" | "no";
export type SortOption = "score" | "newest" | "oldest";

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  matchFilter: MatchFilter;
  onMatchFilterChange: (value: MatchFilter) => void;
  internshipFilter: InternshipFilter;
  onInternshipFilterChange: (value: InternshipFilter) => void;
  mboFilter: MboFilter;
  onMboFilterChange: (value: MboFilter) => void;
  sortOption: SortOption;
  onSortOptionChange: (value: SortOption) => void;
};

const selectClass =
  "w-full appearance-none rounded-xl border border-border bg-surface py-2 pl-3 pr-8 text-sm font-medium text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

export function JobFilters({
  search,
  onSearchChange,
  matchFilter,
  onMatchFilterChange,
  internshipFilter,
  onInternshipFilterChange,
  mboFilter,
  onMboFilterChange,
  sortOption,
  onSortOptionChange,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);

  const isAllActive =
    matchFilter === "all" && internshipFilter === "all" && mboFilter === "all";

  const advancedCount =
    (search.trim() ? 1 : 0) +
    (sortOption !== "score" ? 1 : 0) +
    (mboFilter === "unknown" || mboFilter === "no" ? 1 : 0) +
    (internshipFilter === "regular" ? 1 : 0) +
    (matchFilter === "low" ? 1 : 0);

  function pillClass(active: boolean) {
    return `inline-flex min-h-9 flex-shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-500 ease-out ${
      active
        ? "border-accent/40 bg-accent-light text-accent"
        : "border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
    }`;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <HapticBox
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              onMatchFilterChange("all");
              onInternshipFilterChange("all");
              onMboFilterChange("all");
            }}
          >
            <button
              type="button"
              aria-pressed={isAllActive}
              onClick={() => {
                triggerNavFeedback();
                onMatchFilterChange("all");
                onInternshipFilterChange("all");
                onMboFilterChange("all");
              }}
              className={pillClass(isAllActive)}
            >
              All
            </button>
          </HapticBox>

          <HapticBox
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              onMatchFilterChange(matchFilter === "high" ? "all" : "high");
            }}
          >
            <button
              type="button"
              aria-pressed={matchFilter === "high"}
              onClick={() => {
                triggerNavFeedback();
                onMatchFilterChange(matchFilter === "high" ? "all" : "high");
              }}
              className={pillClass(matchFilter === "high")}
            >
              Best Matches (70%+)
            </button>
          </HapticBox>

          <HapticBox
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              onInternshipFilterChange(
                internshipFilter === "internship" ? "all" : "internship",
              );
            }}
          >
            <button
              type="button"
              aria-pressed={internshipFilter === "internship"}
              onClick={() => {
                triggerNavFeedback();
                onInternshipFilterChange(
                  internshipFilter === "internship" ? "all" : "internship",
                );
              }}
              className={pillClass(internshipFilter === "internship")}
            >
              Internships
            </button>
          </HapticBox>

          <HapticBox
            overlayClassName="rounded-full"
            onTap={() => {
              triggerNavFeedback();
              onMboFilterChange(mboFilter === "yes" ? "all" : "yes");
            }}
          >
            <button
              type="button"
              aria-pressed={mboFilter === "yes"}
              onClick={() => {
                triggerNavFeedback();
                onMboFilterChange(mboFilter === "yes" ? "all" : "yes");
              }}
              className={pillClass(mboFilter === "yes")}
            >
              Accepts MBO
            </button>
          </HapticBox>
        </div>

        <HapticBox
          overlayClassName="rounded-full"
          onTap={() => {
            triggerNavFeedback();
            setIsOpen((prev) => !prev);
          }}
        >
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => {
              triggerNavFeedback();
              setIsOpen((prev) => !prev);
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            More filters
            {advancedCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-foreground">
                {advancedCount}
              </span>
            )}
          </button>
        </HapticBox>
      </div>

      {isOpen && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.9fr]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by company or role..."
              className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          <div className="relative">
            <select
              value={mboFilter}
              onChange={(e) => onMboFilterChange(e.target.value as MboFilter)}
              className={selectClass}
              aria-label="Filter by MBO acceptance"
            >
              <option value="all">Any MBO Status</option>
              <option value="yes">Accepts MBO</option>
              <option value="unknown">MBO Unspecified</option>
              <option value="no">HBO / WO Only</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          </div>

          <div className="relative">
            <select
              value={internshipFilter}
              onChange={(e) =>
                onInternshipFilterChange(e.target.value as InternshipFilter)
              }
              className={selectClass}
              aria-label="Filter by role type"
            >
              <option value="all">All Types</option>
              <option value="internship">Internships (Stage)</option>
              <option value="regular">Regular Jobs</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          </div>

          <div className="relative">
            <select
              value={sortOption}
              onChange={(e) => onSortOptionChange(e.target.value as SortOption)}
              className={selectClass}
              aria-label="Sort jobs"
            >
              <option value="score">Match Score</option>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          </div>
        </div>
      )}
    </div>
  );
}
