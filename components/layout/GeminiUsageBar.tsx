"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Sparkles } from "lucide-react";

type UsageData = {
  configured: boolean;
  model: string;
  dailyRequestLimit: number;
  requestsRemainingToday: number;
  nextResetAt: string;
  requestsToday: number;
  inputTokensToday: number;
  outputTokensToday: number;
  totalTokensToday: number;
  lastStatus: "ok" | "rate_limited" | "error" | "idle";
  resetsAtLabel: string;
};

const USAGE_EVENT = "berryjob:gemini-usage-updated";

export function notifyGeminiUsageUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(USAGE_EVENT));
  }
}

function formatCompactTokens(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(value);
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

  const isLowQuota = remainingPercent > 0 && remainingPercent <= 20;
  const isLimitReached = usage.requestsRemainingToday === 0;

  const dotClass = !usage.configured
    ? "bg-error"
    : isLimitReached
      ? "bg-error"
      : isLowQuota ||
          usage.lastStatus === "rate_limited" ||
          usage.lastStatus === "error"
        ? "bg-warning"
        : "bg-success";

  const barFillClass = isLimitReached
    ? "bg-error"
    : isLowQuota
      ? "bg-warning"
      : "bg-success";

  const statusLabel = !usage.configured
    ? "Key missing"
    : isLimitReached
      ? "Limit reached"
      : usage.lastStatus === "rate_limited"
        ? "Rate limited (429)"
        : isLowQuota
          ? "Low quota"
          : usage.lastStatus === "error"
            ? "Last call error"
            : "Active";

  const statusBadgeClass = !usage.configured || isLimitReached
    ? "bg-accent-muted text-error"
    : isLowQuota ||
        usage.lastStatus === "rate_limited" ||
        usage.lastStatus === "error"
      ? "bg-warning text-warning-foreground"
      : "bg-success-lightest text-success-foreground";

  return (
    <div className="border-b border-border bg-surface-secondary">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-text-secondary sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
            <span
              className={`h-2 w-2 rounded-full ${dotClass}`}
              aria-hidden="true"
            />
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{usage.model}</span>
          </span>

          <span className="text-border-muted">•</span>

          <span className="inline-flex items-center gap-2">
            <span>
              <strong className="font-semibold text-text-primary">
                {usage.requestsRemainingToday} / {usage.dailyRequestLimit}
              </strong>{" "}
              free reqs left today
            </span>
            <span
              className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-border-light sm:inline-block"
              aria-hidden="true"
            >
              <span
                className={`block h-full rounded-full transition-all ${barFillClass}`}
                style={{ width: `${remainingPercent}%` }}
              />
            </span>
          </span>

          <span className="text-border-muted">•</span>

          <span
            title={`Input: ${usage.inputTokensToday.toLocaleString()} tokens · Output: ${usage.outputTokensToday.toLocaleString()} tokens`}
          >
            <strong className="font-medium text-text-primary">
              {formatCompactTokens(usage.totalTokensToday)}
            </strong>{" "}
            tokens used
          </span>

          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${statusBadgeClass}`}
          >
            {statusLabel}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-text-muted md:inline">
            {formatResetCountdown(usage.nextResetAt)} · midnight PT
          </span>
          <a
            href="https://aistudio.google.com/usage"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
          >
            Check Free Plan in AI Studio
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
