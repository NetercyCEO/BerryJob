"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  JobFilters,
  type InternshipFilter,
  type MatchFilter,
  type MboFilter,
  type SortOption,
} from "@/components/find-jobs/JobFilters";
import { JobsPagination } from "@/components/find-jobs/JobsPagination";
import { JobsTable } from "@/components/find-jobs/JobsTable";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { notifyGeminiUsageUpdated } from "@/components/layout/GeminiUsageBar";
import type { Job } from "@/types";

const CocoaJar3D = dynamic(
  () => import("@/components/3d/CocoaJar3D").then((m) => m.CocoaJar3D),
  {
    ssr: false,
    loading: () => <div className="mx-auto h-[190px] w-[240px]" />,
  },
);

const PAGE_SIZE = 20;
const MIN_SEARCH_LOADER_MS = 3000;

type Props = {
  initialJobs: Job[];
  initialTotalCount: number;
  defaultJobTitle: string;
  defaultLocation: string;
  defaultInternshipOnly: boolean;
  defaultMboOnly: boolean;
  suggestedTitles: string[];
};

export function FindJobsClient({
  initialJobs,
  initialTotalCount,
  defaultJobTitle,
  defaultLocation,
  defaultInternshipOnly,
  defaultMboOnly,
  suggestedTitles,
}: Props) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [isSearching, setIsSearching] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [filterSearch, setFilterSearch] = useState("");
  const [matchFilter, setMatchFilter] = useState<MatchFilter>("all");
  const [internshipFilter, setInternshipFilter] =
    useState<InternshipFilter>("all");
  const [mboFilter, setMboFilter] = useState<MboFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("score");
  const [currentPage, setCurrentPage] = useState(1);

  const didMountRef = useRef(false);

  const fetchJobs = useCallback(
    async (
      search: string,
      match: MatchFilter,
      internship: InternshipFilter,
      mbo: MboFilter,
      sort: SortOption,
      page: number,
    ) => {
      setIsFetching(true);
      try {
        const params = new URLSearchParams({
          search,
          matchFilter: match,
          internshipFilter: internship,
          mboFilter: mbo,
          sortOption: sort,
          page: String(page),
        });

        const res = await fetch(`/api/jobs?${params.toString()}`);
        const json = (await res.json()) as {
          success: boolean;
          data?: { jobs: Job[]; totalCount: number };
        };

        if (res.ok && json.success && json.data) {
          setJobs(json.data.jobs);
          setTotalCount(json.data.totalCount);
        }
      } catch {
        // Keep existing rows on transient error
      } finally {
        setIsFetching(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    const timer = setTimeout(() => {
      fetchJobs(
        filterSearch,
        matchFilter,
        internshipFilter,
        mboFilter,
        sortOption,
        currentPage,
      );
    }, 200);

    return () => clearTimeout(timer);
  }, [
    filterSearch,
    matchFilter,
    internshipFilter,
    mboFilter,
    sortOption,
    currentPage,
    fetchJobs,
  ]);

  async function handleSearch(payload: {
    jobTitle: string;
    location: string;
    internshipOnly: boolean;
    mboOnly: boolean;
  }) {
    setIsSearching(true);
    setSuccessMessage(null);
    setErrorMessage(null);
    const startedAt = Date.now();

    try {
      const res = await fetch("/api/agent/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        success: boolean;
        data?: { successMessage: string };
        error?: string;
      };

      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_SEARCH_LOADER_MS) {
        await new Promise<void>((r) =>
          window.setTimeout(r, MIN_SEARCH_LOADER_MS - elapsed),
        );
      }

      if (!res.ok || !json.success) {
        setErrorMessage(json.error ?? "Job search failed. Please try again.");
        notifyGeminiUsageUpdated();
        return;
      }

      setSuccessMessage(json.data?.successMessage ?? "Search complete.");
      notifyGeminiUsageUpdated();
      setCurrentPage(1);
      await fetchJobs(
        filterSearch,
        matchFilter,
        internshipFilter,
        mboFilter,
        sortOption,
        1,
      );
    } catch {
      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_SEARCH_LOADER_MS) {
        await new Promise<void>((r) =>
          window.setTimeout(r, MIN_SEARCH_LOADER_MS - elapsed),
        );
      }
      setErrorMessage("Network error. Please try again.");
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <SearchControls
        defaultJobTitle={defaultJobTitle}
        defaultLocation={defaultLocation}
        defaultInternshipOnly={defaultInternshipOnly}
        defaultMboOnly={defaultMboOnly}
        suggestedTitles={suggestedTitles}
        onSearch={handleSearch}
        isSearching={isSearching}
        successMessage={successMessage}
        errorMessage={errorMessage}
      />

      <JobFilters
        search={filterSearch}
        onSearchChange={(val) => {
          setFilterSearch(val);
          setCurrentPage(1);
        }}
        matchFilter={matchFilter}
        onMatchFilterChange={(val) => {
          setMatchFilter(val);
          setCurrentPage(1);
        }}
        internshipFilter={internshipFilter}
        onInternshipFilterChange={(val) => {
          setInternshipFilter(val);
          setCurrentPage(1);
        }}
        mboFilter={mboFilter}
        onMboFilterChange={(val) => {
          setMboFilter(val);
          setCurrentPage(1);
        }}
        sortOption={sortOption}
        onSortOptionChange={(val) => {
          setSortOption(val);
          setCurrentPage(1);
        }}
      />

      {isSearching ? (
        <div className="landing-hero-glow flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-10 text-center shadow-card">
          <CocoaJar3D
            immediate
            interactive={false}
            className="h-[190px] w-[240px]"
          />
          <p className="mt-2 text-sm font-semibold text-text-primary">
            Finding &amp; scoring Dutch roles...
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Checking live openings and summarizing descriptions
          </p>
        </div>
      ) : (
        <>
          <JobsTable jobs={jobs} isLoading={isFetching} />

          <JobsPagination
            currentPage={currentPage}
            totalCount={totalCount}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}
