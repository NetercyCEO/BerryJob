"use client";

import { ChevronDown, Search } from "lucide-react";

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
  "appearance-none rounded-lg border border-border bg-surface py-2 pl-3 pr-8 text-sm font-medium text-text-primary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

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
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
          aria-hidden="true"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter by company or role..."
          className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <select
            value={matchFilter}
            onChange={(e) => onMatchFilterChange(e.target.value as MatchFilter)}
            className={selectClass}
            aria-label="Filter by match score"
          >
            <option value="all">All Matches</option>
            <option value="high">High Match (70%+)</option>
            <option value="low">Low Match (&lt;70%)</option>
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
    </div>
  );
}
