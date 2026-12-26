"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";

import { deleteJob } from "@/actions/jobs";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import { showToast } from "@/lib/toast";

const PENDING_DELETE_KEY = "berryjob:pending-delete";
const PENDING_DELETE_EVENT = "berryjob:pending-delete-change";
const JOB_DELETED_EVENT = "berryjob:job-deleted";

type Props = {
  jobId: string;
  applyUrl?: string | null;
};

function setPendingDelete(jobId: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (jobId) {
      window.sessionStorage.setItem(PENDING_DELETE_KEY, jobId);
    } else {
      window.sessionStorage.removeItem(PENDING_DELETE_KEY);
    }
  } catch {
    // Ignore storage unavailability
  }
  window.dispatchEvent(new Event(PENDING_DELETE_EVENT));
}

export function JobActions({ jobId, applyUrl }: Props) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function handleRemoveJob() {
    if (isRemoving) return;
    setIsRemoving(true);
    setMenuOpen(false);
    triggerNavFeedback();

    let cancelled = false;
    setPendingDelete(jobId);

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      void (async () => {
        const res = await deleteJob(jobId);
        if (res.success) {
          window.dispatchEvent(
            new CustomEvent(JOB_DELETED_EVENT, { detail: { jobId } }),
          );
        }
        try {
          if (window.sessionStorage.getItem(PENDING_DELETE_KEY) === jobId) {
            setPendingDelete(null);
          }
        } catch {
          setPendingDelete(null);
        }
        router.refresh();
      })();
    }, 4200);

    const cancelDelete = () => {
      cancelled = true;
      window.clearTimeout(timerId);
      setPendingDelete(null);
      showToast({
        message: "Job restored",
        tone: "default",
        durationMs: 2000,
      });
    };

    showToast({
      message: "Job removed",
      actionLabel: "Undo",
      durationMs: 4200,
      onAction: cancelDelete,
    });

    router.push("/find-jobs");
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <HapticBox
        overlayClassName="rounded-full"
        onTap={() => {
          triggerNavFeedback();
          router.push("/find-jobs");
        }}
      >
        <Link
          href="/find-jobs"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-text-secondary shadow-card transition-colors hover:bg-surface-secondary hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Jobs
        </Link>
      </HapticBox>

      <div ref={menuRef} className="relative">
        <HapticBox
          overlayClassName="rounded-full"
          onTap={() => {
            triggerNavFeedback();
            setMenuOpen((prev) => !prev);
          }}
        >
          <button
            type="button"
            aria-label="More job actions"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => {
              triggerNavFeedback();
              setMenuOpen((prev) => !prev);
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-text-secondary shadow-card transition-colors hover:bg-surface-secondary hover:text-text-primary"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>
        </HapticBox>

        {menuOpen && (
          <div
            role="menu"
            className="glass-dock animate-fg-fade absolute right-0 top-11 z-40 w-52 rounded-2xl border border-border p-1.5"
          >
            {applyUrl && (
              <HapticBox
                className="relative block w-full"
                overlayClassName="rounded-xl"
                onTap={() => {
                  triggerNavFeedback();
                  setMenuOpen(false);
                  window.open(applyUrl, "_blank", "noopener,noreferrer");
                }}
              >
                <a
                  role="menuitem"
                  href={applyUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
                >
                  <ExternalLink
                    className="h-3.5 w-3.5 text-text-muted"
                    aria-hidden="true"
                  />
                  Open original post
                </a>
              </HapticBox>
            )}

            <HapticBox
              className="relative block w-full"
              overlayClassName="rounded-xl"
              disabled={isRemoving}
              onTap={handleRemoveJob}
            >
              <button
                role="menuitem"
                type="button"
                disabled={isRemoving}
                onClick={handleRemoveJob}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-error transition-colors hover:bg-surface-secondary disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove job
              </button>
            </HapticBox>
          </div>
        )}
      </div>
    </div>
  );
}
