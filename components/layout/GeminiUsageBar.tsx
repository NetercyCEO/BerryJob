"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Sparkles } from "lucide-react";

type UsageData = {
  configured: boolean;
  model: string;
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

  const dotClass = !usage.configured
    ? "bg-error"
    : usage.lastStatus === "rate_limited" || usage.lastStatus === "error"
      ? "bg-warning"
      : "bg-success";

  const statusLabel = !usage.configured
    ? "Key missing"
    : usage.lastStatus === "rate_limited"
      ? "Rate limited (429)"
      : usage.lastStatus === "error"
        ? "Last call error"
        : "Active";

  const statusBadgeClass = !usage.configured
    ? "bg-accent-muted text-error"
    : usage.lastStatus === "rate_limited" || usage.lastStatus === "error"
      ? "bg-warning text-warning-foreground"
      : "bg-success-lightest text-success-foreground";

  return (
    <div className="border-b border-border bg-surface-secondary">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-text-secondary sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
            <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{usage.model}</span>
          </span>

          <span className="text-border-muted">•</span>

          <span>
            <strong className="font-medium text-text-primary">
              {usage.requestsToday}
            </strong>{" "}
            {usage.requestsToday === 1 ? "req today" : "reqs today"}
          </span>

          <span className="text-border-muted">•</span>

          <span
            title={`Input: ${usage.inputTokensToday.toLocaleString()} tokens · Output: ${usage.outputTokensToday.toLocaleString()} tokens`}
          >
            <strong className="font-medium text-text-primary">
              {formatCompactTokens(usage.totalTokensToday)}
            </strong>{" "}
            tokens
          </span>

          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${statusBadgeClass}`}
          >
            {statusLabel}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-text-muted sm:inline">
            Resets {usage.resetsAtLabel.toLowerCase()}
          </span>
          <a
            href="https://aistudio.google.com/usage"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
          >
            Live Quota in AI Studio
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
