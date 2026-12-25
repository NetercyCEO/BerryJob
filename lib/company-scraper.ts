import * as cheerio from "cheerio";

import type { Job } from "@/types";

export type ScrapedPage = {
  url: string;
  title: string;
  excerpt: string;
};

export type CompanyPagesResult = {
  homepageUrl: string | null;
  pages: ScrapedPage[];
  sources: string[];
};

const FETCH_TIMEOUT_MS = 8000;
const MAX_SUB_PAGES = 3;
const MAX_EXCERPT_LEN = 3000;

const JOB_BOARD_HOSTS = [
  "adzuna.nl",
  "adzuna.com",
  "greenhouse.io",
  "lever.co",
  "workdayjobs.com",
  "myworkdayjobs.com",
  "ashbyhq.com",
  "workable.com",
  "smartrecruiters.com",
  "icims.com",
  "indeed.com",
  "indeed.nl",
  "werkzoeken.nl",
  "nationalevacaturebank.nl",
  "monsterboard.nl",
];

const PREFERRED_PATH_KEYWORDS = [
  "over-ons",
  "about",
  "engineering",
  "blog",
  "product",
  "werken-bij",
  "careers",
  "team",
];

function cleanCompanySlug(companyName: string | null): string {
  return (companyName ?? "company")
    .replace(/\b(b\.?v\.?|n\.?v\.?|inc\.?|llc|ltd\.?|corp\.?|co\.?)\b/gi, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase()
    .trim();
}

function getRootDomain(hostname: string): string {
  const parts = hostname.replace(/^www\./, "").split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");
  const second = parts.at(-2);
  const tld = parts.at(-1);
  if (
    second &&
    tld &&
    tld.length === 2 &&
    ["ac", "co", "com", "gov", "net", "org"].includes(second)
  ) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}

function isJobBoard(hostname: string): boolean {
  const host = hostname.replace(/^www\./, "").toLowerCase();
  return JOB_BOARD_HOSTS.some((board) => host.endsWith(board));
}

async function fetchHtml(url: string): Promise<{ finalUrl: string; html: string } | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "BerryJobResearchBot/1.0 (+https://berryjob.vercel.app)",
        Accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) return null;

    const html = await res.text();
    return { finalUrl: res.url, html };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function extractReadableText(html: string): {
  title: string;
  excerpt: string;
  links: string[];
} {
  const $ = cheerio.load(html);
  const title = $("title").first().text().trim();
  const metaDesc = $('meta[name="description"]').attr("content")?.trim() ?? "";

  const links: string[] = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (href) links.push(href);
  });

  $("script, style, noscript, svg, iframe, nav, footer, header, form").remove();
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const combined = [metaDesc, bodyText].filter(Boolean).join("\n\n");

  return {
    title,
    excerpt: combined.slice(0, MAX_EXCERPT_LEN),
    links,
  };
}

async function resolveHomepageUrl(
  job: Pick<Job, "company" | "external_apply_url" | "source_url">,
): Promise<string | null> {
  const candidate = job.external_apply_url ?? job.source_url;
  if (candidate) {
    const fetched = await fetchHtml(candidate);
    if (fetched) {
      try {
        const parsed = new URL(fetched.finalUrl);
        if (!isJobBoard(parsed.hostname)) {
          return `https://${getRootDomain(parsed.hostname)}`;
        }
      } catch {
        // Fallback below
      }
    }
  }

  const slug = cleanCompanySlug(job.company);
  if (!slug) return null;

  for (const domain of [`https://www.${slug}.nl`, `https://www.${slug}.com`]) {
    const probe = await fetchHtml(domain);
    if (probe) return probe.finalUrl;
  }

  return null;
}

export async function fetchCompanyPages(
  job: Pick<Job, "company" | "external_apply_url" | "source_url">,
): Promise<CompanyPagesResult> {
  try {
    const homepageUrl = await resolveHomepageUrl(job);
    if (!homepageUrl) {
      return { homepageUrl: null, pages: [], sources: [] };
    }

    const homeRes = await fetchHtml(homepageUrl);
    if (!homeRes) {
      return { homepageUrl, pages: [], sources: [] };
    }

    const homeParsed = extractReadableText(homeRes.html);
    const pages: ScrapedPage[] = [
      {
        url: homeRes.finalUrl,
        title: homeParsed.title || job.company || "Homepage",
        excerpt: homeParsed.excerpt,
      },
    ];
    const sources: string[] = [homeRes.finalUrl];

    const rootDomain = getRootDomain(new URL(homeRes.finalUrl).hostname);
    const candidateLinks = new Set<string>();

    for (const rawLink of homeParsed.links) {
      try {
        const resolved = new URL(rawLink, homeRes.finalUrl);
        if (resolved.protocol !== "https:" && resolved.protocol !== "http:") {
          continue;
        }
        if (getRootDomain(resolved.hostname) !== rootDomain) continue;
        const lowerPath = resolved.pathname.toLowerCase();
        if (PREFERRED_PATH_KEYWORDS.some((kw) => lowerPath.includes(kw))) {
          candidateLinks.add(`${resolved.origin}${resolved.pathname}`);
        }
      } catch {
        // Skip invalid href
      }
    }

    const subUrls = Array.from(candidateLinks)
      .filter((u) => u !== homeRes.finalUrl)
      .slice(0, MAX_SUB_PAGES);

    for (const subUrl of subUrls) {
      const subRes = await fetchHtml(subUrl);
      if (!subRes) continue;
      const subParsed = extractReadableText(subRes.html);
      if (subParsed.excerpt.length < 80) continue;

      pages.push({
        url: subRes.finalUrl,
        title: subParsed.title || subUrl,
        excerpt: subParsed.excerpt,
      });
      sources.push(subRes.finalUrl);
    }

    return { homepageUrl: homeRes.finalUrl, pages, sources };
  } catch (error) {
    console.error("[lib/company-scraper]", error);
    return { homepageUrl: null, pages: [], sources: [] };
  }
}
