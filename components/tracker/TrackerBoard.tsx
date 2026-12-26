"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  Loader2,
  MoreHorizontal,
  StickyNote,
} from "lucide-react";

import { updateApplicationStatus, updateJobNotes } from "@/actions/jobs";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { CompanyMonogram } from "@/components/ui/CompanyMonogram";
import { MatchRing } from "@/components/ui/MatchRing";
import { triggerNavFeedback, triggerSuccessFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";
import { formatDate } from "@/lib/utils";
import type { ApplicationStatus, Job } from "@/types";

export type TrackerColumnKey = Exclude<ApplicationStatus, "new">;

const COLUMNS: Array<{
  key: TrackerColumnKey;
  label: string;
  badgeClass: string;
}> = [
  {
    key: "saved",
    label: "Saved",
    badgeClass: "bg-surface-tertiary text-text-secondary",
  },
  {
    key: "applied",
    label: "Applied",
    badgeClass: "bg-info-lightest text-info-foreground",
  },
  {
    key: "interview",
    label: "Interview",
    badgeClass: "bg-accent-light text-accent",
  },
  {
    key: "offer",
    label: "Offer",
    badgeClass: "bg-success-lightest text-success-foreground",
  },
  {
    key: "rejected",
    label: "Rejected",
    badgeClass: "bg-surface-tertiary text-text-muted",
  },
];

const COLUMN_LABEL_MAP: Record<TrackerColumnKey, string> = {
  saved: "Saved",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

const NEXT_STEP: Partial<
  Record<TrackerColumnKey, { status: TrackerColumnKey; label: string }>
> = {
  saved: { status: "applied", label: "Mark applied" },
  applied: { status: "interview", label: "Got interview" },
  interview: { status: "offer", label: "Got offer" },
};

type Props = {
  initialJobs: Job[];
  initialTab?: TrackerColumnKey;
};

type CardProps = {
  job: Job;
  index: number;
  compact: boolean;
  draggable?: boolean;
  isEditingNotes: boolean;
  notesDraft: string;
  isSavingNotes: boolean;
  isMenuOpen: boolean;
  onDragStart?: (e: React.DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
  onToggleNotes: () => void;
  onCloseNotes: () => void;
  onChangeNotesDraft: (value: string) => void;
  onSaveNotes: () => void;
  onToggleMenu: () => void;
  onMove: (nextStatus: TrackerColumnKey) => void;
};

function TrackerJobCard({
  job,
  index,
  compact,
  draggable = false,
  isEditingNotes,
  notesDraft,
  isSavingNotes,
  isMenuOpen,
  onDragStart,
  onDragEnd,
  onToggleNotes,
  onCloseNotes,
  onChangeNotesDraft,
  onSaveNotes,
  onToggleMenu,
  onMove,
}: CardProps) {
  const status = job.application_status as TrackerColumnKey;
  const nextStep = NEXT_STEP[status];
  const shouldStagger = index < 8;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [openUpward, setOpenUpward] = useState(false);

  function handleToggleMenu() {
    if (!isMenuOpen) {
      const rect = triggerRef.current?.getBoundingClientRect();
      setOpenUpward(
        Boolean(rect && window.innerHeight - rect.bottom < 220 && rect.top > 220),
      );
    }
    onToggleMenu();
  }

  return (
    <article
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      style={shouldStagger ? { animationDelay: `${index * 35}ms` } : undefined}
      className={`card-lift relative flex min-h-[156px] flex-col justify-between rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5 xl:min-h-[178px] ${
        isMenuOpen ? "z-50" : "z-0"
      } ${
        shouldStagger ? "animate-fg-fade" : ""
      } ${draggable ? "cursor-grab active:cursor-grabbing" : ""}`}
    >
      <div>
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <CompanyMonogram name={job.company} size="sm" />
          <span className="truncate text-xs font-medium text-text-secondary">
            {job.company ?? "Unknown company"}
          </span>
        </div>
        <MatchRing
          score={job.match_score ?? 0}
          size={32}
          className="flex-shrink-0"
        />
      </div>

      <Link
        href={`/find-jobs/${job.id}`}
        className="mt-2.5 block line-clamp-2 text-sm font-semibold leading-5 text-text-primary transition-colors hover:text-accent"
      >
        {job.title ?? "Untitled role"}
      </Link>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {job.is_internship && (
          <span className="rounded-full bg-surface-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
            Stage
          </span>
        )}
        {job.accepts_mbo === "yes" && (
          <span className="rounded-full bg-surface-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
            MBO
          </span>
        )}
        {job.is_tailored && (
          <span className="rounded-full bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent">
            Tailored
          </span>
        )}
        <span className="ml-auto text-xs text-text-muted">
          {formatDate(job.applied_at ?? job.found_at)}
        </span>
      </div>

      {job.notes && !isEditingNotes && (
        <p className="mt-2 line-clamp-1 italic text-xs text-text-muted">
          {job.notes}
        </p>
      )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border-light pt-3">
        {nextStep ? (
          <HapticBox
            className="relative inline-flex min-w-0"
            overlayClassName="rounded-full"
          >
            <button
              type="button"
              onClick={() => {
                triggerNavFeedback();
                onMove(nextStep.status);
              }}
              className="inline-flex min-h-7 items-center gap-1 whitespace-nowrap rounded-full border border-border bg-surface-secondary px-2.5 py-1 text-xs font-medium text-text-primary transition-colors hover:border-accent/40 hover:bg-accent-light hover:text-accent"
            >
              <span>{nextStep.label}</span>
              <ArrowRight className="h-3 w-3 flex-shrink-0" />
            </button>
          </HapticBox>
        ) : (
          <span className="text-xs text-text-muted">
            {COLUMN_LABEL_MAP[status]}
          </span>
        )}

        <div className="flex flex-shrink-0 items-center gap-1.5">
          <HapticBox
            className="relative inline-flex"
            overlayClassName="rounded-full"
          >
            <button
              type="button"
              aria-expanded={isEditingNotes}
              aria-label={job.notes ? "Edit note" : "Add note"}
              title={job.notes ? "Edit note" : "Add note"}
              onClick={onToggleNotes}
              className={`inline-flex h-7 items-center justify-center gap-1 rounded-full text-xs font-medium transition-colors ${
                compact ? "w-7" : "px-2.5"
              } ${
                job.notes || isEditingNotes
                  ? "bg-accent-muted text-accent"
                  : "border border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
              }`}
            >
              <StickyNote className="h-3.5 w-3.5 flex-shrink-0" />
              {!compact && <span>{job.notes ? "Notes" : "Note"}</span>}
            </button>
          </HapticBox>

          <div
            className="relative"
            data-tracker-menu="true"
          >
            <HapticBox
              className="relative inline-flex"
              overlayClassName="rounded-full"
            >
              <button
                ref={triggerRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={isMenuOpen}
                aria-label="Move to stage"
                title="Move to stage"
                onClick={handleToggleMenu}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </button>
            </HapticBox>

            {isMenuOpen && (
              <div
                role="menu"
                aria-label="Move job to stage"
                className={`animate-fg-fade absolute right-0 z-50 w-40 rounded-xl border border-border bg-surface p-1 shadow-card ${
                  openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
                }`}
              >
                {COLUMNS.map((col) => {
                  const isCurrent = col.key === status;
                  return (
                    <button
                      key={col.key}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        triggerNavFeedback();
                        onMove(col.key);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                        isCurrent
                          ? "bg-accent-muted text-accent"
                          : "text-text-primary hover:bg-surface-secondary"
                      }`}
                    >
                      <span>{col.label}</span>
                      {isCurrent && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {isEditingNotes && (
        <div className="mt-2.5 space-y-2 border-t border-border-light pt-2.5">
          <textarea
            rows={2}
            value={notesDraft}
            onChange={(e) => onChangeNotesDraft(e.target.value)}
            placeholder="Interview date, contact, follow-up..."
            className="block w-full min-w-0 max-w-full resize-none rounded-xl border border-border bg-surface-secondary px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <div className="flex justify-end gap-1.5">
            <HapticBox overlayClassName="rounded-full">
              <button
                type="button"
                onClick={onCloseNotes}
                className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-secondary"
              >
                Cancel
              </button>
            </HapticBox>
            <HapticBox
              overlayClassName="rounded-full"
              disabled={isSavingNotes}
            >
              <button
                type="button"
                disabled={isSavingNotes}
                onClick={onSaveNotes}
                className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {isSavingNotes && <Loader2 className="h-3 w-3 animate-spin" />}
                Save
              </button>
            </HapticBox>
          </div>
        </div>
      )}
    </article>
  );
}

export function TrackerBoard({ initialJobs, initialTab = "saved" }: Props) {
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [hoverColumn, setHoverColumn] = useState<TrackerColumnKey | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotesId, setSavingNotesId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TrackerColumnKey>(initialTab);

  useEffect(() => {
    if (!openMenuId) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-tracker-menu="true"]')) {
        setOpenMenuId(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenuId]);

  const newJobs = jobs.filter((j) => j.application_status === "new").slice(0, 3);

  async function moveJob(
    jobId: string,
    nextStatus: TrackerColumnKey,
    customToast?: string,
  ) {
    setOpenMenuId(null);
    const currentJob = jobs.find((j) => j.id === jobId);
    if (!currentJob || currentJob.application_status === nextStatus) return;

    const previous = jobs;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              application_status: nextStatus,
              applied_at:
                nextStatus === "applied"
                  ? new Date().toISOString()
                  : j.applied_at,
            }
          : j,
      ),
    );

    const res = await updateApplicationStatus(jobId, nextStatus);
    if (res.success) {
      triggerSuccessFeedback();
      showToast({
        message: customToast ?? `Moved to ${COLUMN_LABEL_MAP[nextStatus]}`,
        tone: "success",
      });
    } else {
      setJobs(previous);
      showToast({
        message: res.error ?? "Failed to update job status",
        tone: "error",
      });
    }
  }

  function toggleNotesEditor(job: Job) {
    triggerNavFeedback();
    setOpenMenuId(null);
    if (editingNotesId === job.id) {
      setEditingNotesId(null);
    } else {
      setEditingNotesId(job.id);
      setNotesDraft(job.notes ?? "");
    }
  }

  function closeNotesEditor() {
    triggerNavFeedback();
    setEditingNotesId(null);
  }

  async function saveNotes(jobId: string) {
    triggerNavFeedback();
    setSavingNotesId(jobId);
    const res = await updateJobNotes(jobId, notesDraft);
    setSavingNotesId(null);

    if (res.success) {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, notes: notesDraft.trim() || null } : j,
        ),
      );
      setEditingNotesId(null);
      triggerSuccessFeedback();
      showToast({ message: "Note saved", tone: "success" });
    } else {
      showToast({
        message: res.error ?? "Failed to save note",
        tone: "error",
      });
    }
  }

  const activeTabJobs = jobs.filter((j) => j.application_status === activeTab);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Tracker</h1>

      {/* Mobile & Tablet Tabbed View (< xl, zero horizontal scroll) */}
      <div className="space-y-4 xl:hidden">
        <div
          role="tablist"
          aria-label="Application stages"
          className="flex flex-wrap gap-2"
        >
          {COLUMNS.map((col) => {
            const count = jobs.filter(
              (j) => j.application_status === col.key,
            ).length;
            const isActive = activeTab === col.key;
            return (
              <HapticBox
                key={col.key}
                className="relative inline-flex"
                overlayClassName="rounded-full"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    triggerNavFeedback();
                    setOpenMenuId(null);
                    setActiveTab(col.key);
                  }}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 ${
                    isActive
                      ? "border-accent/40 bg-accent-light text-accent"
                      : "border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                  }`}
                >
                  <span>{col.label}</span>
                  <span className="tabular-nums opacity-75">{count}</span>
                </button>
              </HapticBox>
            );
          })}
        </div>

        {activeTabJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-xs text-text-muted">
            No roles in {COLUMN_LABEL_MAP[activeTab]} yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {activeTabJobs.map((job, idx) => (
              <TrackerJobCard
                key={job.id}
                job={job}
                index={idx}
                compact={false}
                isEditingNotes={editingNotesId === job.id}
                notesDraft={notesDraft}
                isSavingNotes={savingNotesId === job.id}
                isMenuOpen={openMenuId === job.id}
                onToggleNotes={() => toggleNotesEditor(job)}
                onCloseNotes={closeNotesEditor}
                onChangeNotesDraft={setNotesDraft}
                onSaveNotes={() => void saveNotes(job.id)}
                onToggleMenu={() => {
                  triggerNavFeedback();
                  setOpenMenuId((prev) => (prev === job.id ? null : job.id));
                }}
                onMove={(nextStatus) => void moveJob(job.id, nextStatus)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop 5-Column Drag-and-Drop Board (xl+ only) */}
      <div className="hidden xl:block">
        <div className="grid grid-cols-5 gap-4">
          {COLUMNS.map((col) => {
            const colJobs = jobs.filter(
              (j) => j.application_status === col.key,
            );
            const isOver = hoverColumn === col.key;

            return (
              <section
                key={col.key}
                aria-label={`${col.label} column`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setHoverColumn(col.key);
                }}
                onDragLeave={() => setHoverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setHoverColumn(null);
                  const id = e.dataTransfer.getData("text/plain") || draggedId;
                  if (id) void moveJob(id, col.key);
                  setDraggedId(null);
                }}
                className={`flex min-h-[420px] flex-col rounded-2xl border p-3 transition-colors ${
                  isOver
                    ? "border-accent bg-accent-muted"
                    : "border-border bg-surface-secondary"
                }`}
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${col.badgeClass}`}
                  >
                    {col.label}
                  </span>
                  <span className="text-xs font-medium tabular-nums text-text-muted">
                    {colJobs.length}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  {colJobs.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border p-4 text-center text-xs text-text-muted">
                      Drop roles here
                    </div>
                  ) : (
                    colJobs.map((job, idx) => (
                      <TrackerJobCard
                        key={job.id}
                        job={job}
                        index={idx}
                        compact
                        draggable
                        isEditingNotes={editingNotesId === job.id}
                        notesDraft={notesDraft}
                        isSavingNotes={savingNotesId === job.id}
                        isMenuOpen={openMenuId === job.id}
                        onDragStart={(e) => {
                          setOpenMenuId(null);
                          setDraggedId(job.id);
                          e.dataTransfer.setData("text/plain", job.id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setHoverColumn(null);
                        }}
                        onToggleNotes={() => toggleNotesEditor(job)}
                        onCloseNotes={closeNotesEditor}
                        onChangeNotesDraft={setNotesDraft}
                        onSaveNotes={() => void saveNotes(job.id)}
                        onToggleMenu={() => {
                          triggerNavFeedback();
                          setOpenMenuId((prev) =>
                            prev === job.id ? null : job.id,
                          );
                        }}
                        onMove={(nextStatus) =>
                          void moveJob(job.id, nextStatus)
                        }
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* Curated preview strip cleanly below the board */}
      {newJobs.length > 0 && (
        <section className="mt-2 space-y-3">
          <div className="flex justify-end">
            <Link
              href="/find-jobs"
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:text-accent"
            >
              <span>More</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {newJobs.map((job, idx) => (
              <article
                key={job.id}
                style={{ animationDelay: `${idx * 35}ms` }}
                className="animate-fg-fade card-lift flex min-h-[104px] items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5"
              >
                <CompanyMonogram name={job.company} size="sm" />

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/find-jobs/${job.id}`}
                    className="block line-clamp-2 text-sm font-semibold leading-5 text-text-primary transition-colors hover:text-accent"
                  >
                    {job.title ?? "Untitled role"}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-text-secondary">
                    {job.company ?? "Unknown company"}
                  </p>
                </div>

                <div className="flex flex-shrink-0 items-center gap-2.5">
                  <MatchRing score={job.match_score ?? 0} size={30} />
                  <HapticBox
                    className="relative inline-flex"
                    overlayClassName="rounded-full"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        triggerNavFeedback();
                        void moveJob(job.id, "saved", "Saved to tracker");
                      }}
                      className="inline-flex min-h-8 items-center gap-1 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-accent/40 hover:bg-accent-light hover:text-accent"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      <span>Save</span>
                    </button>
                  </HapticBox>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
