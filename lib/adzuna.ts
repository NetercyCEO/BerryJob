import * as cheerio from "cheerio";

import type { MboAcceptance, Profile } from "@/types";

export type AdzunaJob = {
  id: string;
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  description: string;
  redirect_url: string;
  salary_min?: number;
  salary_max?: number;
  salary_is_predicted?: "0" | "1";
  contract_type?: string;
  created: string;
  category?: { tag: string; label: string };
  datePosted?: string | null;
  validThrough?: string | null;
  employmentTypes?: string[];
};

export type SearchNlJobsInput = {
  jobTitle: string;
  location?: string;
  internshipOnly?: boolean;
  mboOnly?: boolean;
  resultsPerPage?: number;
  maxDaysOld?: number;
};

export type BaselineEvaluation = {
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
  isInternship: boolean;
  acceptsMbo: MboAcceptance;
  mboNotes: string;
};

export function isAdzunaConfigured(): boolean {
  return Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY);
}

export function formatAdzunaSalary(job: AdzunaJob): string | null {
  if (job.salary_min == null) return null;
  const minK = Math.round(job.salary_min / 1000);
  const maxK = Math.round((job.salary_max ?? job.salary_min) / 1000);
  if (minK === maxK) return `€${minK}k`;
  return `€${minK}k - €${maxK}k`;
}

const CLOSED_LISTING_PATTERNS = [
  /\bclose soon\b/i,
  /\bsluit binnenkort\b/i,
  /vacature\s+(is\s+)?(verlopen|gesloten|niet meer beschikbaar)/i,
  /deze vacature staat niet meer online/i,
  /this job (has )?(expired|is no longer available|is closed)/i,
  /job (is )?no longer (available|active|open)/i,
  /position has been filled/i,
];

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function extractJobPostingJsonLd(
  $: cheerio.CheerioAPI,
): Record<string, unknown> | null {
  let found: Record<string, unknown> | null = null;

  $('script[type="application/ld+json"]').each((_, el) => {
    if (found) return;
    const raw = $(el).text().trim();
    if (!raw) return;

    try {
      const parsed: unknown = JSON.parse(raw);
      const candidates = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of candidates) {
        if (item && typeof item === "object") {
          const obj = item as Record<string, unknown>;
          if (obj["@type"] === "JobPosting") {
            found = obj;
            return;
          }
        }
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  });

  return found;
}

async function verifyAndEnrichListing(
  job: AdzunaJob,
  maxAgeDays: number,
): Promise<AdzunaJob | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(job.redirect_url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "BerryJob/1.0 (Netherlands Job Assistant)",
        Accept: "text/html",
      },
      cache: "no-store",
    });

    if (res.status === 404 || res.status === 410) {
      return null;
    }

    if (!res.ok) {
      // Fail-open on 403/429/5xx to avoid dropping valid jobs blocked by bot checks.
      return job;
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    const bodyText = $("body").text().replace(/\s+/g, " ").slice(0, 30_000);
    if (CLOSED_LISTING_PATTERNS.some((pattern) => pattern.test(bodyText))) {
      return null;
    }

    const posting = extractJobPostingJsonLd($);
    if (!posting) {
      return job;
    }

    const now = Date.now();
    const validThrough =
      typeof posting.validThrough === "string" ? posting.validThrough : null;
    if (validThrough) {
      const validThroughMs = Date.parse(validThrough);
      if (!Number.isNaN(validThroughMs) && validThroughMs <= now + ONE_DAY_MS) {
        return null;
      }
    }

    const datePosted =
      typeof posting.datePosted === "string" ? posting.datePosted : null;
    if (datePosted) {
      const datePostedMs = Date.parse(datePosted);
      if (
        !Number.isNaN(datePostedMs) &&
        now - datePostedMs > maxAgeDays * ONE_DAY_MS
      ) {
        return null;
      }
    }

    let description = job.description;
    if (typeof posting.description === "string" && posting.description.trim()) {
      const spacedHtml = posting.description
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/(p|div|h[1-6]|li|ul|ol|tr|section|article)>/gi, "\n");
      const cleaned = cheerio
        .load(spacedHtml)
        .text()
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .replace(/[ \t]{2,}/g, " ")
        .trim();
      if (cleaned.length > description.length) {
        description = cleaned.slice(0, 6000);
      }
    }

    const rawEmp = posting.employmentType;
    const employmentTypes = Array.isArray(rawEmp)
      ? rawEmp.filter((t): t is string => typeof t === "string")
      : typeof rawEmp === "string"
        ? [rawEmp]
        : [];

    return {
      ...job,
      description,
      datePosted,
      validThrough,
      employmentTypes,
    };
  } catch {
    return job;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchAdzunaPage(params: URLSearchParams): Promise<AdzunaJob[]> {
  const response = await fetch(
    `https://api.adzuna.com/v1/api/jobs/nl/search/1?${params.toString()}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error(`Adzuna NL API error: ${response.status}`);
  }

  const data = (await response.json()) as { results?: AdzunaJob[] };
  return data.results ?? [];
}

export async function searchNlJobs({
  jobTitle,
  location = "",
  internshipOnly = false,
  mboOnly = false,
  resultsPerPage = 10,
  maxDaysOld = 14,
}: SearchNlJobsInput): Promise<AdzunaJob[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error(
      "Adzuna API credentials (ADZUNA_APP_ID and ADZUNA_APP_KEY) are not configured in .env.local.",
    );
  }

  const queryParts: string[] = [jobTitle.trim()];
  const lowerTitle = jobTitle.toLowerCase();

  if (
    internshipOnly &&
    !lowerTitle.includes("stage") &&
    !lowerTitle.includes("stagiair") &&
    !lowerTitle.includes("intern")
  ) {
    queryParts.push("stage");
  }

  if (mboOnly && !lowerTitle.includes("mbo")) {
    queryParts.push("MBO");
  }

  const fetchCount = Math.min(Math.max(resultsPerPage * 2, 15), 25);

  const buildParams = (daysOld: number) => {
    const params = new URLSearchParams({
      app_id: appId,
      app_key: appKey,
      what: queryParts.filter(Boolean).join(" "),
      results_per_page: String(fetchCount),
      max_days_old: String(daysOld),
      sort_by: "date",
      "content-type": "application/json",
    });

    if (location.trim()) {
      params.set("where", location.trim());
    }

    return params;
  };

  const candidates14 = await fetchAdzunaPage(buildParams(maxDaysOld));
  let verified = (
    await Promise.all(
      candidates14.map((job) =>
        verifyAndEnrichListing(job, Math.max(maxDaysOld + 7, 21)),
      ),
    )
  ).filter((job): job is AdzunaJob => job !== null);

  if (verified.length === 0 && maxDaysOld < 30) {
    const candidates30 = await fetchAdzunaPage(buildParams(30));
    verified = (
      await Promise.all(
        candidates30.map((job) => verifyAndEnrichListing(job, 35)),
      )
    ).filter((job): job is AdzunaJob => job !== null);
  }

  return verified.slice(0, resultsPerPage);
}

export function evaluateJobBaseline(
  job: AdzunaJob,
  profile: Pick<Profile, "skills" | "education_track" | "seeking_internship">,
): BaselineEvaluation {
  const haystack = `${job.title} ${job.description}`.toLowerCase();

  const isInternship =
    Boolean(job.employmentTypes?.some((t) => /intern/i.test(t))) ||
    /\b(stage|stagiair|stagiaire|internship|intern|afstudeerstage|meeloopstage)\b/i.test(
      haystack,
    );

  const excludesMbo =
    /\b(geen mbo|no mbo|hbo\/wo only|uitsluitend hbo|uitsluitend wo|only hbo|only wo|wo\/hbo niveau)\b/i.test(
      haystack,
    );
  const mentionsMbo = /\b(mbo|mbo-?4|mbo-?3|mbo-?2|bol|bbl|sbb)\b/i.test(
    haystack,
  );
  const mentionsHboWoOnly =
    /\b(hbo|wo|bachelor|master)\b/i.test(haystack) && !mentionsMbo;

  let acceptsMbo: MboAcceptance = "unknown";
  let mboNotes = "Education level not explicitly confirmed in the snippet.";

  if (excludesMbo) {
    acceptsMbo = "no";
    mboNotes = "Listing explicitly restricts applicants away from MBO.";
  } else if (mentionsMbo) {
    acceptsMbo = "yes";
    mboNotes = "Listing explicitly mentions MBO eligibility.";
  } else if (mentionsHboWoOnly) {
    acceptsMbo = "no";
    mboNotes = "Listing specifies HBO/WO level without mentioning MBO.";
  }

  const userSkills = profile.skills.filter((s) => s.trim().length > 0);
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of userSkills) {
    if (haystack.includes(skill.toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  let matchScore = 50;
  if (userSkills.length > 0) {
    const ratio = matchedSkills.length / Math.min(userSkills.length, 6);
    matchScore = Math.min(95, Math.max(35, Math.round(45 + ratio * 45)));
  }

  if (profile.seeking_internship && isInternship) {
    matchScore = Math.min(98, matchScore + 5);
  }
  if (profile.education_track === "MBO") {
    if (acceptsMbo === "yes") matchScore = Math.min(98, matchScore + 8);
    if (acceptsMbo === "no") matchScore = Math.max(20, matchScore - 15);
  }

  const reasonParts: string[] = [];
  if (matchedSkills.length > 0) {
    reasonParts.push(`Matches your skills: ${matchedSkills.slice(0, 5).join(", ")}.`);
  } else {
    reasonParts.push(
      "Baseline keyword match based on your current profile skills.",
    );
  }
  if (isInternship) {
    reasonParts.push("Detected as an internship (stage).");
  }
  reasonParts.push(mboNotes);

  return {
    matchScore,
    matchReason: reasonParts.join(" "),
    matchedSkills: matchedSkills.slice(0, 8),
    missingSkills: missingSkills.slice(0, 6),
    isInternship,
    acceptsMbo,
    mboNotes,
  };
}
