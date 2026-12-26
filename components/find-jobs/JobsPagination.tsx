"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";

type Props = {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

export function JobsPagination({
  currentPage,
  totalCount,
  pageSize,
  onPageChange,
}: Props) {
  const totalPages = Math.ceil(totalCount / pageSize);

  if (totalCount === 0) return null;

  function selectPage(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    triggerNavFeedback();
    onPageChange(page);
  }

  function getPageNumbers(): (number | "...")[] {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "...")[] = [1];
    if (currentPage > 3) pages.push("...");

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  }

  const prevDisabled = currentPage <= 1;
  const nextDisabled = currentPage >= totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center pt-1"
    >
      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
        <HapticBox
          overlayClassName="rounded-full"
          disabled={prevDisabled}
          onTap={() => selectPage(currentPage - 1)}
        >
          <button
            type="button"
            aria-label="Previous page"
            disabled={prevDisabled}
            onClick={() => selectPage(currentPage - 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-40 sm:h-9 sm:w-9"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </HapticBox>

        {getPageNumbers().map((item, idx) =>
          item === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1 text-sm text-text-muted sm:px-1.5"
            >
              …
            </span>
          ) : (
            <HapticBox
              key={item}
              overlayClassName="rounded-full"
              onTap={() => selectPage(item)}
            >
              <button
                type="button"
                aria-current={item === currentPage ? "page" : undefined}
                onClick={() => selectPage(item)}
                className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full border px-2 text-sm font-medium tabular-nums transition-colors sm:h-9 sm:min-w-9 sm:px-2.5 ${
                  item === currentPage
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-surface text-text-primary hover:bg-surface-secondary"
                }`}
              >
                {item}
              </button>
            </HapticBox>
          ),
        )}

        <HapticBox
          overlayClassName="rounded-full"
          disabled={nextDisabled}
          onTap={() => selectPage(currentPage + 1)}
        >
          <button
            type="button"
            aria-label="Next page"
            disabled={nextDisabled}
            onClick={() => selectPage(currentPage + 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-40 sm:h-9 sm:w-9"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </HapticBox>
      </div>
    </nav>
  );
}
