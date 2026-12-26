"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";

type UsageData = {
  dailyRequestLimit: number;
  requestsRemainingToday: number;
  nextResetAt: string;
};

const USAGE_EVENT = "berryjob:gemini-usage-updated";
const RING_RADIUS = 8.25;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function notifyGeminiUsageUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(USAGE_EVENT));
  }
}

function formatResetCountdown(iso: string): string {
  const diffMs = Date.parse(iso) - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 60_000) {
    return "Resets soon";
  }
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) {
    return `Resets in ${minutes}m`;
  }
  return `Resets in ${hours}h ${minutes}m`;
}

export function GeminiUsageBar() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadUsage = useCallback(async () => {
    try {
      const res = await fetch("/api/gemini/usage", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { success: boolean; data?: UsageData };
      if (json.success && json.data) {
        setUsage(json.data);
      }
    } catch {
      // Non-blocking quota ring
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!active) return;
      await loadUsage();
    }
    void init();

    const handleRefresh = () => {
      void loadUsage();
    };

    window.addEventListener(USAGE_EVENT, handleRefresh);
    window.addEventListener("focus", handleRefresh);
    return () => {
      active = false;
      window.removeEventListener(USAGE_EVENT, handleRefresh);
      window.removeEventListener("focus", handleRefresh);
    };
  }, [loadUsage]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && containerRef.current && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading AI quota"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="h-5 w-5 -rotate-90 animate-pulse"
          aria-hidden="true"
        >
          <circle
            cx="10"
            cy="10"
            r={RING_RADIUS}
            stroke="var(--color-border)"
            strokeWidth="1.75"
          />
        </svg>
        <Sparkles
          className="pointer-events-none absolute h-2.5 w-2.5 animate-pulse text-accent/50"
          aria-hidden="true"
        />
      </div>
    );
  }

  if (!usage) return null;

  const remainingPercent =
    usage.dailyRequestLimit > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (usage.requestsRemainingToday / usage.dailyRequestLimit) * 100,
            ),
          ),
        )
      : 0;

  const isDepleted = remainingPercent === 0;
  const strokeColor = isDepleted
    ? "var(--color-error)"
    : "var(--color-accent)";
  const dashOffset =
    RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(100, remainingPercent)) / 100);
  const resetText = formatResetCountdown(usage.nextResetAt);

  function handleToggle() {
    triggerNavFeedback();
    setIsOpen((prev) => !prev);
  }

  return (
    <div ref={containerRef} className="relative">
      <HapticBox overlayClassName="rounded-full" onTap={handleToggle}>
        <button
          type="button"
          data-feedback="custom"
          onClick={handleToggle}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={`AI quota: ${remainingPercent}% left (${usage.requestsRemainingToday} of ${usage.dailyRequestLimit}), ${resetText}`}
          title={`${remainingPercent}% left · ${resetText}`}
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors duration-300 hover:bg-surface-secondary hover:text-text-primary"
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-5 w-5 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="10"
              cy="10"
              r={RING_RADIUS}
              stroke="var(--color-border)"
              strokeWidth="1.75"
            />
            <circle
              cx="10"
              cy="10"
              r={RING_RADIUS}
              stroke={strokeColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={isDepleted ? 0 : dashOffset}
              className="transition-[stroke-dashoffset,stroke] duration-500 ease-premium"
            />
          </svg>
          <Sparkles
            className={`pointer-events-none absolute h-2.5 w-2.5 ${
              isDepleted ? "text-error" : "text-accent"
            }`}
            aria-hidden="true"
          />
        </button>
      </HapticBox>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Daily AI quota"
          className="animate-fg-fade fixed right-4 top-[calc(4.5rem+env(safe-area-inset-top))] z-50 w-[min(15.5rem,calc(100vw-2rem))] rounded-2xl border border-border bg-surface p-3.5 shadow-card sm:absolute sm:right-0 sm:top-12 sm:w-56"
        >
          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
            <span className="flex items-center gap-1.5 font-semibold text-text-primary">
              <Sparkles
                className={`h-3.5 w-3.5 flex-shrink-0 ${
                  isDepleted ? "text-error" : "text-accent"
                }`}
                aria-hidden="true"
              />
              {remainingPercent}% left
            </span>
            <span className="text-text-muted">
              {usage.requestsRemainingToday} / {usage.dailyRequestLimit}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Remaining daily requests"
            aria-valuenow={remainingPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-border-light"
          >
            <span
              className={`block h-full rounded-full transition-[width] duration-500 ease-premium ${
                isDepleted ? "bg-error" : "bg-accent"
              }`}
              style={{ width: `${remainingPercent}%` }}
            />
          </div>

          <p className="mt-2 text-xs tabular-nums text-text-muted">
            {resetText}
          </p>
        </div>
      )}
    </div>
  );
}
