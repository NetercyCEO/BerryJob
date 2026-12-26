"use client";

import { useCallback, useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

type UsageData = {
  dailyRequestLimit: number;
  requestsRemainingToday: number;
  nextResetAt: string;
};

const USAGE_EVENT = "berryjob:gemini-usage-updated";

export function notifyGeminiUsageUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(USAGE_EVENT));
  }
}

type ResetCountdown = {
  short: string;
  full: string;
};

function formatResetCountdown(iso: string): ResetCountdown {
  const diffMs = Date.parse(iso) - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 60_000) {
    return { short: "Soon", full: "Resets soon" };
  }
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) {
    return { short: `${minutes}m`, full: `Resets in ${minutes}m` };
  }
  return {
    short: `${hours}h ${minutes}m`,
    full: `Resets in ${hours}h ${minutes}m`,
  };
}

export function GeminiUsageBar() {
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUsage = useCallback(async () => {
    try {
      const res = await fetch("/api/gemini/usage", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { success: boolean; data?: UsageData };
      if (json.success && json.data) {
        setUsage(json.data);
      }
    } catch {
      // Non-blocking status bar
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

  if (isLoading) {
    return (
      <div
        className="border-t border-border/80 bg-surface-secondary/85"
        aria-busy="true"
        aria-label="Loading daily usage"
      >
        <div className="mx-auto flex min-h-4 max-w-[1440px] items-center justify-between gap-2 px-4 py-1.5 text-[11px] leading-4 sm:gap-4 sm:px-6 sm:py-2 sm:text-xs lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <Sparkles
              className="h-3.5 w-3.5 flex-shrink-0 animate-pulse text-accent/50"
              aria-hidden="true"
            />
            <span
              className="h-1.5 flex-1 max-w-[96px] animate-pulse rounded-full bg-surface-tertiary sm:max-w-[140px]"
              aria-hidden="true"
            />
            <span
              className="h-3 w-16 flex-shrink-0 animate-pulse rounded-full bg-surface-tertiary sm:w-20"
              aria-hidden="true"
            />
          </div>
          <span
            className="h-3 w-12 flex-shrink-0 animate-pulse rounded-full bg-surface-tertiary sm:w-24"
            aria-hidden="true"
          />
        </div>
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

  const barFillClass = remainingPercent === 0 ? "bg-error" : "bg-accent";
  const countdown = formatResetCountdown(usage.nextResetAt);

  return (
    <div
      className="border-t border-border/80 bg-surface-secondary/85"
      role="region"
      aria-label="Daily usage"
    >
      <div className="mx-auto flex min-h-4 max-w-[1440px] items-center justify-between gap-2 px-4 py-1.5 text-[11px] leading-4 sm:gap-4 sm:px-6 sm:py-2 sm:text-xs lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <Sparkles
            className="h-3.5 w-3.5 flex-shrink-0 text-accent"
            aria-hidden="true"
          />

          <span
            role="progressbar"
            aria-label="Remaining daily requests"
            aria-valuenow={remainingPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 min-w-[36px] flex-1 max-w-[96px] overflow-hidden rounded-full bg-border-light sm:max-w-[140px]"
          >
            <span
              className={`block h-full rounded-full transition-all ${barFillClass}`}
              style={{ width: `${remainingPercent}%` }}
            />
          </span>

          <span className="flex-shrink-0 whitespace-nowrap tabular-nums">
            <span className="font-semibold text-text-primary">
              {remainingPercent}%
            </span>{" "}
            <span className="text-text-muted">
              ({usage.requestsRemainingToday}/{usage.dailyRequestLimit})
            </span>
          </span>
        </div>

        <span
          className="flex-shrink-0 whitespace-nowrap tabular-nums text-text-muted"
          title={countdown.full}
          aria-label={countdown.full}
        >
          <span className="sm:hidden">{countdown.short}</span>
          <span className="hidden sm:inline">{countdown.full}</span>
        </span>
      </div>
    </div>
  );
}
