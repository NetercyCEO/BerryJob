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

  return (
    <div className="border-t border-border/80 bg-surface-secondary/85">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:gap-4 sm:px-6 sm:py-2 sm:text-xs lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <span className="inline-flex flex-shrink-0 items-center gap-1 font-medium text-text-secondary sm:gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            AI Quota
          </span>

          <span
            className="h-1.5 w-16 flex-shrink-0 overflow-hidden rounded-full bg-border-light sm:w-28"
            aria-hidden="true"
          >
            <span
              className={`block h-full rounded-full transition-all ${barFillClass}`}
              style={{ width: `${remainingPercent}%` }}
            />
          </span>

          <span className="truncate tabular-nums">
            <span className="font-semibold text-text-primary">
              {remainingPercent}%
            </span>{" "}
            <span className="text-text-muted">
              ({usage.requestsRemainingToday}/{usage.dailyRequestLimit})
            </span>
          </span>
        </div>

        <span className="flex-shrink-0 whitespace-nowrap tabular-nums text-text-muted">
          {formatResetCountdown(usage.nextResetAt)}
        </span>
      </div>
    </div>
  );
}
