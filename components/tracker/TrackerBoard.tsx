"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookmarkPlus,
  Building2,
  ChevronDown,
  Loader2,
  StickyNote,
} from "lucide-react";

import { updateApplicationStatus, updateJobNotes } from "@/actions/jobs";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback, triggerSuccessFeedback } from "@/lib/feedback";
import { formatDate, getMatchScoreTextColor } from "@/lib/utils";
import type { ApplicationStatus, Job } from "@/types";

const COLUMNS: Array<{
  key: Exclude<ApplicationStatus, "new">;
  label: string;
  badgeClass: string;
}> = [
  {
    key: "saved",
    label: "Saved",
    badgeClass: "bg-surface-secondary text-text-secondary",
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
    badgeClass: "bg-surface-secondary text-text-muted",
  },
];

type Props = {
  initialJobs: Job[];
};

export function TrackerBoard({ initialJobs }: Props) {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [hoverColumn, setHoverColumn] = useState<ApplicationStatus | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotesId, setSavingNotesId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeMobileCol, setActiveMobileCol] =
    useState<Exclude<ApplicationStatus, "new">>("saved");

  const newJobs = jobs.filter((j) => j.application_status === "new").slice(0, 3);

  async function moveJob(jobId: string, nextStatus: ApplicationStatus) {
    setErrorMsg(null);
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
    if (!res.success) {
      setJobs(previous);
      setErrorMsg(res.error ?? "Failed to update job status.");
    }
  }

  function toggleNotesEditor(job: Job) {
    triggerNavFeedback();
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
    } else {
      setErrorMsg(res.error ?? "Failed to save notes.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">
            Application Tracker
          </h1>
        </div>

        <HapticBox
          overlayClassName="rounded-full"
          onTap={() => {
            triggerNavFeedback();
            router.push("/find-jobs");
          }}
        >
          <Link
            href="/find-jobs"
            className="inline-flex min-h-9 items-center justify-center rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
          >
            Find More Jobs
          </Link>
        </HapticBox>
      </div>

      {errorMsg && (
        <p className="rounded-lg border border-error bg-surface px-4 py-2 text-sm text-error">
          {errorMsg}
        </p>
      )}

      {/* Mobile Status Tab Switcher + Single Active Column */}
      <div className="space-y-3 md:hidden">
        <div className="flex flex-wrap gap-1.5">
          {COLUMNS.map((col) => {
            const count = jobs.filter(
              (j) => j.application_status === col.key,
            ).length;
            const isActive = activeMobileCol === col.key;
            return (
              <HapticBox
                key={col.key}
                className="relative inline-flex"
                overlayClassName="rounded-full"
                onTap={() => {
                  triggerNavFeedback();
                  setActiveMobileCol(col.key);
                }}
              >
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    triggerNavFeedback();
                    setActiveMobileCol(col.key);
                  }}
                  className={`inline-flex min-h-8 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-all duration-500 ease-out ${
                    isActive
                      ? "border-accent/40 bg-accent-light text-accent"
                      : "border-border bg-surface text-text-secondary"
                  }`}
                >
                  <span>{col.label}</span>
                  <span className="tabular-nums opacity-75">{count}</span>
                </button>
              </HapticBox>
            );
          })}
        </div>

        {(() => {
          const colJobs = jobs.filter(
            (j) => j.application_status === activeMobileCol,
          );
          if (colJobs.length === 0) {
            return (
              <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-xs text-text-muted">
                No jobs here yet
              </div>
            );
          }

          return (
            <div className="space-y-2.5">
              {colJobs.map((job) => {
                const isEditing = editingNotesId === job.id;
                return (
                  <article
                    key={job.id}
                    className="rounded-2xl border border-border bg-surface p-3.5 shadow-card"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-text-secondary">
                        <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">
                          {job.company ?? "Unknown"}
                        </span>
                      </span>
                      <span
                        className={`flex-shrink-0 text-xs font-semibold ${getMatchScoreTextColor(job.match_score ?? 0)}`}
                      >
                        {job.match_score ?? 0}%
                      </span>
                    </div>

                    <Link
                      href={`/find-jobs/${job.id}`}
                      className="mt-1 block line-clamp-2 text-sm font-semibold leading-5 text-text-primary hover:text-accent"
                    >
                      {job.title ?? "Untitled role"}
                    </Link>

                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      {job.is_internship && (
                        <span className="rounded-full bg-info-lightest px-2 py-0.5 text-[10px] font-medium text-info-foreground">
                          Stage
                        </span>
                      )}
                      {job.accepts_mbo === "yes" && (
                        <span className="rounded-full bg-success-lightest px-2 py-0.5 text-[10px] font-medium text-success-foreground">
                          MBO
                        </span>
                      )}
                      {job.is_tailored && (
                        <span className="rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-medium text-accent">
                          Tailored
                        </span>
                      )}
                      <span className="ml-auto text-[11px] text-text-muted">
                        {formatDate(job.applied_at ?? job.found_at)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                      <HapticBox
                        className="relative inline-flex flex-shrink-0"
                        overlayClassName="rounded-full"
                        onTap={() => toggleNotesEditor(job)}
                      >
                        <button
                          type="button"
                          aria-expanded={isEditing}
                          onClick={() => toggleNotesEditor(job)}
                          className={`inline-flex min-h-7 flex-shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition-colors ${
                            job.notes
                              ? "bg-accent-muted text-accent"
                              : "text-text-secondary hover:bg-surface-secondary hover:text-accent"
                          }`}
                        >
                          <StickyNote className="h-3 w-3" />
                          {job.notes ? "Notes" : "Note"}
                        </button>
                      </HapticBox>

                      <div className="relative w-32 flex-shrink-0">
                        <select
                          aria-label="Move job status"
                          value={job.application_status}
                          onChange={(e) =>
                            moveJob(
                              job.id,
                              e.target.value as ApplicationStatus,
                            )
                          }
                          className="w-full appearance-none rounded-lg border border-border bg-surface-secondary py-1 pl-2.5 pr-6 text-[11px] font-medium text-text-dark focus:border-accent focus:outline-none"
                        >
                          {COLUMNS.map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-text-muted" />
                      </div>
                    </div>

                    {isEditing && (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Interview date, contact, follow-up..."
                          className="block w-full min-w-0 max-w-full resize-none rounded-lg border border-border bg-surface-secondary px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
                        />
                        <div className="flex justify-end gap-1.5">
                          <HapticBox
                            overlayClassName="rounded-full"
                            onTap={closeNotesEditor}
                          >
                            <button
                              type="button"
                              onClick={closeNotesEditor}
                              className="rounded-full border border-border px-3 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:bg-surface-secondary"
                            >
                              Cancel
                            </button>
                          </HapticBox>
                          <HapticBox
                            overlayClassName="rounded-full"
                            disabled={savingNotesId === job.id}
                            onTap={() => {
                              triggerNavFeedback();
                              void saveNotes(job.id);
                            }}
                          >
                            <button
                              type="button"
                              disabled={savingNotesId === job.id}
                              onClick={() => {
                                triggerNavFeedback();
                                void saveNotes(job.id);
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                            >
                              {savingNotesId === job.id && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              Save
                            </button>
                          </HapticBox>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Desktop 5-Column Drag-and-Drop Board */}
      <div className="hidden overflow-x-auto pb-4 md:block">
        <div className="grid min-w-[1120px] grid-cols-5 gap-4">
          {COLUMNS.map((col) => {
            const colJobs = jobs.filter(
              (j) => j.application_status === col.key,
            );
            const isOver = hoverColumn === col.key;

            return (
              <section
                key={col.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  setHoverColumn(col.key);
                }}
                onDragLeave={() => setHoverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setHoverColumn(null);
                  const id = e.dataTransfer.getData("text/plain") || draggedId;
                  if (id) moveJob(id, col.key);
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
                  <span className="text-xs font-medium text-text-muted">
                    {colJobs.length}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  {colJobs.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border p-4 text-center text-xs text-text-muted">
                      Drop jobs here
                    </div>
                  ) : (
                    colJobs.map((job) => {
                      const isEditing = editingNotesId === job.id;

                      return (
                        <article
                          key={job.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggedId(job.id);
                            e.dataTransfer.setData("text/plain", job.id);
                          }}
                          onDragEnd={() => {
                            setDraggedId(null);
                            setHoverColumn(null);
                          }}
                          className="cursor-grab rounded-xl border border-border bg-surface p-3.5 shadow-card active:cursor-grabbing"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                              <Building2 className="h-3.5 w-3.5" />
                              <span className="truncate max-w-[120px]">
                                {job.company ?? "Unknown"}
                              </span>
                            </span>
                            <span
                              className={`text-xs font-semibold ${getMatchScoreTextColor(job.match_score ?? 0)}`}
                            >
                              {job.match_score ?? 0}%
                            </span>
                          </div>

                          <Link
                            href={`/find-jobs/${job.id}`}
                            className="mt-1.5 block text-sm font-semibold leading-5 text-text-primary hover:text-accent"
                          >
                            {job.title ?? "Untitled role"}
                          </Link>

                          <div className="mt-2 flex flex-wrap gap-1">
                            {job.is_internship && (
                              <span className="rounded-full bg-info-lightest px-2 py-0.5 text-[10px] font-medium text-info-foreground">
                                Stage
                              </span>
                            )}
                            {job.accepts_mbo === "yes" && (
                              <span className="rounded-full bg-success-lightest px-2 py-0.5 text-[10px] font-medium text-success-foreground">
                                MBO
                              </span>
                            )}
                            {job.is_tailored && (
                              <span className="rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-medium text-accent">
                                Tailored
                              </span>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                            <span className="text-[11px] text-text-muted">
                              {formatDate(job.applied_at ?? job.found_at)}
                            </span>

                            <HapticBox
                              className="relative inline-flex flex-shrink-0"
                              overlayClassName="rounded-full"
                              onTap={() => toggleNotesEditor(job)}
                            >
                              <button
                                type="button"
                                aria-expanded={isEditing}
                                onClick={() => toggleNotesEditor(job)}
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                                  job.notes
                                    ? "bg-accent-muted text-accent"
                                    : "text-text-secondary hover:bg-surface-secondary hover:text-accent"
                                }`}
                              >
                                <StickyNote className="h-3 w-3" />
                                {job.notes ? "Notes" : "Note"}
                              </button>
                            </HapticBox>
                          </div>

                          {isEditing && (
                            <div className="mt-2 space-y-2">
                              <textarea
                                rows={2}
                                value={notesDraft}
                                onChange={(e) => setNotesDraft(e.target.value)}
                                placeholder="Interview date, contact, follow-up..."
                                className="block w-full min-w-0 max-w-full resize-none rounded-lg border border-border bg-surface-secondary px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
                              />
                              <div className="flex justify-end gap-1.5">
                                <HapticBox
                                  overlayClassName="rounded-full"
                                  onTap={closeNotesEditor}
                                >
                                  <button
                                    type="button"
                                    onClick={closeNotesEditor}
                                    className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:bg-surface-secondary"
                                  >
                                    Cancel
                                  </button>
                                </HapticBox>
                                <HapticBox
                                  overlayClassName="rounded-full"
                                  disabled={savingNotesId === job.id}
                                  onTap={() => {
                                    triggerNavFeedback();
                                    void saveNotes(job.id);
                                  }}
                                >
                                  <button
                                    type="button"
                                    disabled={savingNotesId === job.id}
                                    onClick={() => {
                                      triggerNavFeedback();
                                      void saveNotes(job.id);
                                    }}
                                    className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                                  >
                                    {savingNotesId === job.id && (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    )}
                                    Save
                                  </button>
                                </HapticBox>
                              </div>
                            </div>
                          )}

                          <div className="relative mt-2">
                            <select
                              aria-label="Move job status"
                              value={job.application_status}
                              onChange={(e) =>
                                moveJob(
                                  job.id,
                                  e.target.value as ApplicationStatus,
                                )
                              }
                              className="w-full appearance-none rounded-lg border border-border bg-surface-secondary py-1 pl-2.5 pr-7 text-[11px] font-medium text-text-dark focus:border-accent focus:outline-none"
                            >
                              {COLUMNS.map((c) => (
                                <option key={c.key} value={c.key}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-text-muted" />
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {newJobs.length > 0 && (
        <section className="rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Quick Save
          </p>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:mt-3 sm:grid-cols-3 sm:gap-3">
            {newJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-3 py-2"
              >
                <div className="min-w-0">
                  <Link
                    href={`/find-jobs/${job.id}`}
                    className="block truncate text-sm font-medium text-text-primary hover:text-accent"
                  >
                    {job.title ?? "Untitled role"}
                  </Link>
                  <p className="truncate text-xs text-text-muted">
                    {job.company ?? "Unknown"} · {job.match_score ?? 0}%
                  </p>
                </div>
                <HapticBox
                  className="relative inline-flex flex-shrink-0"
                  overlayClassName="rounded-lg"
                  onTap={() => {
                    triggerNavFeedback();
                    void moveJob(job.id, "saved");
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      triggerNavFeedback();
                      void moveJob(job.id, "saved");
                    }}
                    className="inline-flex flex-shrink-0 items-center gap-1 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    Save
                  </button>
                </HapticBox>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
