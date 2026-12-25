import type { SupabaseClient } from "@supabase/supabase-js";

export const GEMINI_USAGE_PREFIX = "GEMINI_USAGE:";
export const DEFAULT_FREE_DAILY_REQUEST_LIMIT = 100;

export function getFreeDailyRequestLimit(): number {
  const raw = process.env.GEMINI_FREE_DAILY_LIMIT?.trim();
  if (!raw) return DEFAULT_FREE_DAILY_REQUEST_LIMIT;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed) || parsed <= 0) {
    return DEFAULT_FREE_DAILY_REQUEST_LIMIT;
  }
  return parsed;
}

export type GeminiUsageStatus = "ok" | "rate_limited" | "error";

export type GeminiUsagePayload = {
  model: string;
  feature: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  status: GeminiUsageStatus;
};

export type GeminiUsageSummary = {
  requestsToday: number;
  inputTokensToday: number;
  outputTokensToday: number;
  totalTokensToday: number;
  lastStatus: GeminiUsageStatus | "idle";
  lastCalledAt: string | null;
};

/**
 * Computes the UTC ISO timestamp for 00:00:00 in America/Los_Angeles,
 * matching Google AI Studio's daily RPD reset boundary.
 */
export function getPacificDayStartIso(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(now);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? now.getUTCFullYear());
  const month = Number(parts.find((p) => p.type === "month")?.value ?? now.getUTCMonth() + 1);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? now.getUTCDate());

  // Determine the Pacific UTC offset at noon UTC on that calendar date.
  const probe = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const tzParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    timeZoneName: "shortOffset",
  }).formatToParts(probe);
  const offsetText = tzParts.find((p) => p.type === "timeZoneName")?.value ?? "GMT-8";
  const match = offsetText.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  const sign = match?.[1] === "+" ? 1 : -1;
  const hours = Number(match?.[2] ?? 8);
  const minutes = Number(match?.[3] ?? 0);
  const offsetMs = sign * (hours * 60 + minutes) * 60 * 1000;

  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - offsetMs).toISOString();
}

/**
 * Computes the UTC ISO timestamp for the next 00:00:00 in America/Los_Angeles.
 */
export function getNextPacificResetIso(now: Date = new Date()): string {
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const candidate = getPacificDayStartIso(tomorrow);
  if (Date.parse(candidate) > now.getTime()) {
    return candidate;
  }
  return getPacificDayStartIso(new Date(now.getTime() + 48 * 60 * 60 * 1000));
}

export async function recordGeminiUsage(
  supabase: SupabaseClient,
  userId: string,
  payload: GeminiUsagePayload,
): Promise<void> {
  try {
    await supabase.from("agent_logs").insert({
      user_id: userId,
      level: payload.status === "ok" ? "info" : "warning",
      message: `${GEMINI_USAGE_PREFIX}${JSON.stringify(payload)}`,
    });
  } catch (err) {
    console.warn("[lib/gemini-usage] failed to record usage:", err);
  }
}

export async function getTodayGeminiUsage(
  supabase: SupabaseClient,
  userId: string,
): Promise<GeminiUsageSummary> {
  const sinceIso = getPacificDayStartIso();

  const { data, error } = await supabase
    .from("agent_logs")
    .select("message, created_at")
    .eq("user_id", userId)
    .like("message", `${GEMINI_USAGE_PREFIX}%`)
    .gte("created_at", sinceIso)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error || !data) {
    return {
      requestsToday: 0,
      inputTokensToday: 0,
      outputTokensToday: 0,
      totalTokensToday: 0,
      lastStatus: "idle",
      lastCalledAt: null,
    };
  }

  let requestsToday = 0;
  let inputTokensToday = 0;
  let outputTokensToday = 0;
  let totalTokensToday = 0;
  let lastStatus: GeminiUsageStatus | "idle" = "idle";
  let lastCalledAt: string | null = null;
  const nowMs = Date.now();
  const TRANSIENT_RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

  for (const row of data) {
    if (typeof row.message !== "string") continue;
    const rawJson = row.message.slice(GEMINI_USAGE_PREFIX.length);
    try {
      const parsed = JSON.parse(rawJson) as Partial<GeminiUsagePayload>;
      requestsToday += 1;
      inputTokensToday += typeof parsed.inputTokens === "number" ? parsed.inputTokens : 0;
      outputTokensToday += typeof parsed.outputTokens === "number" ? parsed.outputTokens : 0;
      totalTokensToday += typeof parsed.totalTokens === "number" ? parsed.totalTokens : 0;

      if (
        lastCalledAt === null &&
        typeof row.created_at === "string" &&
        parsed.feature !== "verify_links"
      ) {
        const ageMs = nowMs - Date.parse(row.created_at);
        const isStaleRateLimit =
          parsed.status === "rate_limited" &&
          ageMs > TRANSIENT_RATE_LIMIT_WINDOW_MS;
        lastCalledAt = row.created_at;
        lastStatus = isStaleRateLimit
          ? "ok"
          : parsed.status === "rate_limited" || parsed.status === "error"
            ? parsed.status
            : "ok";
      }
    } catch {
      // Ignore malformed usage log rows
    }
  }

  return {
    requestsToday,
    inputTokensToday,
    outputTokensToday,
    totalTokensToday,
    lastStatus,
    lastCalledAt,
  };
}
