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
  /vacature\s+(is\s+)?(verlopen|gesloten|niet meer beschikbaar)/i,
  /deze vacature staat niet meer online/i,
  /this job (has )?(expired|is no longer available|is closed)/i,
  /job (is )?no longer (available|active|open)/i,
  /position has been filled/i,
];

async function isListingClosedOrClosing(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "BerryJob/1.0 (Netherlands Job Assistant)",
        Accept: "text/html",
      },
      cache: "no-store",
    });

    if (res.status === 404 || res.status === 410) {
      return true;
    }

    if (!res.ok) {
      // Keep listing on 403/429/5xx to avoid dropping valid jobs blocked by bot checks.
      return false;
    }

    const html = (await res.text()).slice(0, 30_000);
    return CLOSED_LISTING_PATTERNS.some((pattern) => pattern.test(html));
  } catch {
    return false;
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

  let candidates = await fetchAdzunaPage(buildParams(maxDaysOld));
  if (candidates.length === 0 && maxDaysOld < 30) {
    candidates = await fetchAdzunaPage(buildParams(30));
  }

  if (candidates.length === 0) {
    return [];
  }

  const closedFlags = await Promise.all(
    candidates.map((job) => isListingClosedOrClosing(job.redirect_url)),
  );

  return candidates
    .filter((_, index) => !closedFlags[index])
    .slice(0, resultsPerPage);
}

export function evaluateJobBaseline(
  job: AdzunaJob,
  profile: Pick<Profile, "skills" | "education_track" | "seeking_internship">,
): BaselineEvaluation {
  const haystack = `${job.title} ${job.description}`.toLowerCase();

  const isInternship =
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
