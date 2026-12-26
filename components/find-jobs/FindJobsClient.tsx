"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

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
import { showToast } from "@/lib/toast";
import { JOBS_PAGE_SIZE } from "@/lib/utils";
import type { Job } from "@/types";

const PENDING_DELETE_KEY = "berryjob:pending-delete";
const PENDING_DELETE_EVENT = "berryjob:pending-delete-change";
const JOB_DELETED_EVENT = "berryjob:job-deleted";

type Props = {
  initialJobs: Job[];
  initialTotalCount: number;
  defaultJobTitle: string;
  defaultLocation: string;
  defaultInternshipOnly: boolean;
  defaultMboOnly: boolean;
  suggestedTitles: string[];
};

function readPendingDeleteId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(PENDING_DELETE_KEY);
  } catch {
    return null;
  }
}

function subscribePendingDelete(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PENDING_DELETE_EVENT, callback);
  return () => {
    window.removeEventListener(PENDING_DELETE_EVENT, callback);
  };
}

function getPendingDeleteServerSnapshot(): string | null {
  return null;
}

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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pendingDeleteId = useSyncExternalStore(
    subscribePendingDelete,
    readPendingDeleteId,
    getPendingDeleteServerSnapshot,
  );

  const [filterSearch, setFilterSearch] = useState("");
  const [matchFilter, setMatchFilter] = useState<MatchFilter>("all");
  const [internshipFilter, setInternshipFilter] =
    useState<InternshipFilter>("all");
  const [mboFilter, setMboFilter] = useState<MboFilter>("all");
  const [sortOption, setSortOption] = useState<SortOption>("score");
  const [currentPage, setCurrentPage] = useState(1);

  const didMountRef = useRef(false);

  useEffect(() => {
    const handleDeleted = (event: Event) => {
      const custom = event as CustomEvent<{ jobId: string }>;
      const deletedId = custom.detail?.jobId;
      if (!deletedId) return;
      setJobs((prev) => prev.filter((job) => job.id !== deletedId));
      setTotalCount((prev) => Math.max(0, prev - 1));
    };
    window.addEventListener(JOB_DELETED_EVENT, handleDeleted);
    return () => {
      window.removeEventListener(JOB_DELETED_EVENT, handleDeleted);
    };
  }, []);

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
      void fetchJobs(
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
    setErrorMessage(null);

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

      if (!res.ok || !json.success) {
        const err = json.error ?? "Job search failed. Please try again.";
        setErrorMessage(err);
        showToast({ message: err, tone: "error" });
        notifyGeminiUsageUpdated();
        return;
      }

      showToast({
        message: json.data?.successMessage ?? "Search complete.",
        tone: "success",
      });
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
      const err = "Network error. Please try again.";
      setErrorMessage(err);
      showToast({ message: err, tone: "error" });
    } finally {
      setIsSearching(false);
    }
  }

  function handlePageChange(nextPage: number) {
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const visibleJobs = (
    pendingDeleteId
      ? jobs.filter((job) => job.id !== pendingDeleteId)
      : jobs
  ).slice(0, JOBS_PAGE_SIZE);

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

      <JobsTable jobs={visibleJobs} isLoading={isFetching || isSearching} />

      <JobsPagination
        currentPage={currentPage}
        totalCount={totalCount}
        pageSize={JOBS_PAGE_SIZE}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
