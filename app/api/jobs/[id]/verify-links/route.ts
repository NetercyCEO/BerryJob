import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import {
  findLiveJobLinksWithGoogleSearch,
  GeminiRateLimitError,
} from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";
import type { Job } from "@/types";

type Context = {
  params: Promise<{ id: string }>;
};

export type VerifiedApplyLink = {
  title: string;
  url: string;
  hostname: string;
  sourceName: string;
  status: "open" | "check_in_browser" | "unavailable" | "closed";
  statusLabel: string;
};

const UNAVAILABLE_PATTERNS =
  /site is currently unavailable|service unavailable|under maintenance/i;

const CLOSED_PATTERNS =
  /\bclose soon\b|\bsluit binnenkort\b|vacature\s+(is\s+)?(verlopen|gesloten|niet meer beschikbaar)|no longer accepting applications|this job (has )?(expired|is no longer available|is closed)|position has been filled/i;

function getSourceName(hostname: string): string {
  const host = hostname.replace(/^www\./i, "").toLowerCase();
  if (host.includes("indeed.")) return "Indeed NL";
  if (host.includes("nationalevacaturebank.nl")) return "Nationale Vacaturebank";
  if (host.includes("jobbird.com")) return "Jobbird";
  if (host.includes("werkzoeken.nl")) return "Werkzoeken.nl";
  if (host.includes("magnet.me")) return "Magnet.me";
  if (host.includes("stage.nl")) return "Stage.nl";
  if (host.includes("stagemarkt.nl")) return "Stagemarkt";
  if (host.includes("monsterboard.nl")) return "Monsterboard";
  if (host.includes("glassdoor.")) return "Glassdoor";
  return host;
}

async function inspectApplyUrl(
  rawUrl: string,
  fallbackTitle: string,
): Promise<VerifiedApplyLink | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  let finalUrl = rawUrl;
  let status: VerifiedApplyLink["status"] = "check_in_browser";
  let statusLabel = "Open to verify";

  try {
    const res = await fetch(rawUrl, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "BerryJob/1.0 (Netherlands Job Assistant)",
        Accept: "text/html",
      },
      cache: "no-store",
    });

    if (res.url && res.url.startsWith("http")) {
      finalUrl = res.url;
    }

    if (res.status === 404 || res.status === 410) {
      status = "closed";
      statusLabel = "Closed / Not found";
    } else if (res.status >= 500) {
      status = "unavailable";
      statusLabel = "Site temporarily down";
    } else if (res.ok) {
      const sample = (await res.text()).slice(0, 30_000);
      if (UNAVAILABLE_PATTERNS.test(sample)) {
        status = "unavailable";
        statusLabel = "Site temporarily down";
      } else if (CLOSED_PATTERNS.test(sample)) {
        status = "closed";
        statusLabel = "Closed / Expired";
      } else {
        status = "open";
        statusLabel = "Live & Open";
      }
    } else {
      status = "check_in_browser";
      statusLabel = "Open to verify";
    }
  } catch {
    status = "check_in_browser";
    statusLabel = "Open to verify";
  } finally {
    clearTimeout(timeout);
  }

  let hostname = "";
  try {
    hostname = new URL(finalUrl).hostname.replace(/^www\./i, "");
  } catch {
    return null;
  }

  if (hostname.includes("adzuna.")) {
    return null;
  }

  if (hostname.includes("vertexaisearch.cloud.google.com")) {
    return null;
  }

  return {
    title: fallbackTitle,
    url: finalUrl,
    hostname,
    sourceName: getSourceName(hostname),
    status,
    statusLabel,
  };
}

const STATUS_ORDER: Record<VerifiedApplyLink["status"], number> = {
  open: 0,
  check_in_browser: 1,
  unavailable: 2,
  closed: 3,
};

export async function POST(
  _req: NextRequest,
  context: Context,
): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const supabase = await createClient();

  const { data: job, error } = await supabase
    .from("jobs")
    .select("id, title, company, location")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle<Pick<Job, "id" | "title" | "company" | "location">>();

  if (error || !job) {
    return NextResponse.json(
      { success: false, error: "Job not found." },
      { status: 404 },
    );
  }

  try {
    const grounded = await findLiveJobLinksWithGoogleSearch(
      {
        title: job.title ?? "Job opening",
        company: job.company ?? "",
        location: job.location,
      },
      { supabase, userId: user.id, feature: "verify_links" },
    );

    const inspected = await Promise.all(
      grounded.citations.map((c) => inspectApplyUrl(c.url, c.title)),
    );

    const seenUrls = new Set<string>();
    const links: VerifiedApplyLink[] = [];
    for (const item of inspected) {
      if (!item || seenUrls.has(item.url)) continue;
      seenUrls.add(item.url);
      links.push(item);
    }

    links.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);

    return NextResponse.json({
      success: true,
      data: {
        grounded: true,
        summary: grounded.summary,
        note: null,
        links,
      },
    });
  } catch (err) {
    if (err instanceof GeminiRateLimitError) {
      return NextResponse.json({
        success: true,
        data: {
          grounded: false,
          summary: "",
          note: err.message,
          links: [],
        },
      });
    }
    console.warn("[api/jobs/verify-links] grounding fallback:", err);
    return NextResponse.json({
      success: true,
      data: {
        grounded: false,
        summary: "",
        note: "Google Search live-check requires a Gemini Tier 1 key (5,000 free searches/month). You can still open any of the direct Dutch job boards below.",
        links: [],
      },
    });
  }
}
