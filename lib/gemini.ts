import { GoogleGenAI, Type } from "@google/genai";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { AdzunaJob } from "@/lib/adzuna";
import {
  getFreeDailyRequestLimit,
  getTodayGeminiUsage,
  recordGeminiUsage,
} from "@/lib/gemini-usage";
import type { CompanyResearchDossier, Job, Profile } from "@/types";

export type GeminiUsageContext = {
  supabase: SupabaseClient;
  userId: string;
  feature: string;
};

export const GEMINI_DEFAULT_MODEL = "gemini-3.5-flash-lite";

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || GEMINI_DEFAULT_MODEL;
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export class GeminiConfigError extends Error {
  constructor(
    message = "AI is not configured yet. Add GEMINI_API_KEY in Vercel environment variables to enable 1-click AI features.",
  ) {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export class GeminiRateLimitError extends Error {
  constructor(
    message = "AI is busy right now — please wait a few seconds and try again.",
  ) {
    super(message);
    this.name = "GeminiRateLimitError";
  }
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiConfigError();
  }
  return new GoogleGenAI({ apiKey });
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { status?: number; code?: number; message?: string };
  if (record.status === 429 || record.code === 429) return true;
  const msg = typeof record.message === "string" ? record.message : "";
  return /429|RESOURCE_EXHAUSTED|rate.?limit|quota/i.test(msg);
}

export async function generateStructuredJson<T>({
  systemInstruction,
  prompt,
  jsonSchema,
  schema,
  usageContext,
}: {
  systemInstruction: string;
  prompt: string;
  jsonSchema: Record<string, unknown>;
  schema: z.ZodType<T>;
  usageContext?: GeminiUsageContext;
}): Promise<T> {
  const ai = getClient();
  const model = getGeminiModel();

  if (usageContext) {
    const dailyLimit = getFreeDailyRequestLimit();
    const today = await getTodayGeminiUsage(
      usageContext.supabase,
      usageContext.userId,
    );
    if (today.requestsToday >= dailyLimit) {
      throw new GeminiRateLimitError(
        `Daily free-tier safety limit (${dailyLimit} requests/day) reached. Resets at midnight PT.`,
      );
    }
  }

  try {
    const interaction = await ai.interactions.create({
      model,
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: jsonSchema,
      },
    });

    if (usageContext) {
      const inputTokens = interaction.usage?.total_input_tokens ?? 0;
      const outputTokens = interaction.usage?.total_output_tokens ?? 0;
      const totalTokens =
        interaction.usage?.total_tokens ?? inputTokens + outputTokens;
      await recordGeminiUsage(usageContext.supabase, usageContext.userId, {
        model,
        feature: usageContext.feature,
        inputTokens,
        outputTokens,
        totalTokens,
        status: "ok",
      });
    }

    const rawText = interaction.output_text;
    if (!rawText) {
      throw new Error("Empty response from Gemini.");
    }

    const parsedJson: unknown = JSON.parse(stripJsonFences(rawText));
    return schema.parse(parsedJson);
  } catch (error) {
    if (error instanceof GeminiConfigError) throw error;
    if (isRateLimitError(error)) {
      if (usageContext) {
        await recordGeminiUsage(usageContext.supabase, usageContext.userId, {
          model,
          feature: usageContext.feature,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          status: "rate_limited",
        });
      }
      throw new GeminiRateLimitError();
    }
    if (usageContext) {
      await recordGeminiUsage(usageContext.supabase, usageContext.userId, {
        model,
        feature: usageContext.feature,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        status: "error",
      });
    }
    throw error;
  }
}

// ---------------------------------------------------------------------------
// 1. Resume PDF -> Profile Extraction
// ---------------------------------------------------------------------------

export const extractedProfileSchema = z.object({
  full_name: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  current_title: z.string().nullable().optional(),
  experience_level: z.string().nullable().optional(),
  years_experience: z.number().nullable().optional(),
  education_track: z.enum(["MBO", "HBO", "WO", "Other"]).nullable().optional(),
  seeking_internship: z.boolean().optional(),
  skills: z.array(z.string()).default([]),
  industries: z.array(z.string()).default([]),
  job_titles_seeking: z.array(z.string()).default([]),
  preferred_locations: z.array(z.string()).default([]),
  portfolio_url: z.string().nullable().optional(),
  work_authorization: z.string().nullable().optional(),
  education: z
    .object({
      degree: z.string().nullable().optional(),
      field: z.string().nullable().optional(),
      institution: z.string().nullable().optional(),
      graduation_year: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  work_experience: z
    .array(
      z.object({
        company: z.string(),
        title: z.string(),
        start_date: z.string().default(""),
        end_date: z.string().nullable().optional(),
        is_current: z.boolean().default(false),
        responsibilities: z.string().default(""),
      }),
    )
    .default([]),
});

export type ExtractedProfile = z.infer<typeof extractedProfileSchema>;

export async function extractProfileFromResumeText(
  resumeText: string,
  usageContext?: GeminiUsageContext,
): Promise<ExtractedProfile> {
  return generateStructuredJson({
    usageContext,
    systemInstruction:
      "You are an expert HR & Dutch education resume parser. Extract only facts present in the resume text. Never invent employers, dates, degrees, or contact info. For Netherlands education_track, classify as MBO, HBO, WO, or Other based on school/degree mentions (e.g. ROC / MBO-4 -> MBO, Hogeschool -> HBO, Universiteit -> WO). Set seeking_internship true if the resume mentions stage, stagiair, internship, or current student status. Suggest 2-5 realistic job_titles_seeking derived from their experience and skills.",
    prompt: `Extract structured BerryJob profile fields from this resume text:\n\n${resumeText}`,
    jsonSchema: {
      type: Type.OBJECT,
      properties: {
        full_name: { type: Type.STRING, nullable: true },
        phone: { type: Type.STRING, nullable: true },
        location: { type: Type.STRING, nullable: true },
        current_title: { type: Type.STRING, nullable: true },
        experience_level: {
          type: Type.STRING,
          nullable: true,
          description:
            "One of: Junior, Mid-Level, Senior, Lead, Manager, Director, Executive",
        },
        years_experience: { type: Type.NUMBER, nullable: true },
        education_track: {
          type: Type.STRING,
          enum: ["MBO", "HBO", "WO", "Other"],
          nullable: true,
        },
        seeking_internship: { type: Type.BOOLEAN },
        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
        industries: { type: Type.ARRAY, items: { type: Type.STRING } },
        job_titles_seeking: { type: Type.ARRAY, items: { type: Type.STRING } },
        preferred_locations: { type: Type.ARRAY, items: { type: Type.STRING } },
        portfolio_url: { type: Type.STRING, nullable: true },
        work_authorization: { type: Type.STRING, nullable: true },
        education: {
          type: Type.OBJECT,
          nullable: true,
          properties: {
            degree: { type: Type.STRING, nullable: true },
            field: { type: Type.STRING, nullable: true },
            institution: { type: Type.STRING, nullable: true },
            graduation_year: { type: Type.STRING, nullable: true },
          },
        },
        work_experience: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              company: { type: Type.STRING },
              title: { type: Type.STRING },
              start_date: { type: Type.STRING },
              end_date: { type: Type.STRING, nullable: true },
              is_current: { type: Type.BOOLEAN },
              responsibilities: { type: Type.STRING },
            },
            required: ["company", "title", "start_date", "is_current", "responsibilities"],
          },
        },
      },
      required: ["skills", "industries", "job_titles_seeking", "preferred_locations", "work_experience"],
    },
    schema: extractedProfileSchema,
  });
}

// ---------------------------------------------------------------------------
// 2. Batch NL Job Scoring & MBO Classification
// ---------------------------------------------------------------------------

const jobScoreItemSchema = z.object({
  index: z.number(),
  match_score: z.number().min(0).max(100),
  match_reason: z.string(),
  matched_skills: z.array(z.string()).default([]),
  missing_skills: z.array(z.string()).default([]),
  is_internship: z.boolean(),
  accepts_mbo: z.enum(["yes", "no", "unknown"]),
  mbo_notes: z.string(),
});

const batchScoreSchema = z.object({
  scores: z.array(jobScoreItemSchema),
});

export type ScoredJobEvaluation = z.infer<typeof jobScoreItemSchema>;

export async function scoreJobsBatch(
  profile: Partial<Profile>,
  listings: AdzunaJob[],
  usageContext?: GeminiUsageContext,
): Promise<ScoredJobEvaluation[]> {
  const profileSummary = {
    current_title: profile.current_title ?? null,
    experience_level: profile.experience_level ?? null,
    years_experience: profile.years_experience ?? null,
    education_track: profile.education_track ?? null,
    seeking_internship: Boolean(profile.seeking_internship),
    skills: (profile.skills ?? []).slice(0, 30),
    industries: (profile.industries ?? []).slice(0, 10),
    job_titles_seeking: (profile.job_titles_seeking ?? []).slice(0, 10),
    preferred_locations: (profile.preferred_locations ?? []).slice(0, 10),
    degree: profile.education?.degree ?? null,
    field: profile.education?.field ?? null,
  };

  const compactJobs = listings.map((job, index) => ({
    index,
    title: job.title,
    company: job.company.display_name,
    location: job.location.display_name,
    contract_type: job.contract_type ?? null,
    description: (job.description ?? "").slice(0, 900),
  }));

  const result = await generateStructuredJson({
    usageContext,
    systemInstruction:
      "You evaluate Netherlands job listings (Dutch or English) against a candidate profile. Return one score entry per listing index. Be strict and realistic with match_score (0-100). Classify is_internship=true for Dutch stage, stagiair, meewerkstage, afstudeerstage, or intern/trainee internship roles. Classify accepts_mbo carefully: 'yes' if MBO / MBO-3 / MBO-4 / BOL / BBL / vmbo-mbo is mentioned or clearly welcome; 'no' only if explicitly HBO/WO only (e.g. 'HBO werk- en denkniveau vereist', 'minimaal HBO', 'bachelor/master required'); otherwise 'unknown'. Keep match_reason and mbo_notes concise (1-2 sentences each).",
    prompt: `Candidate profile:\n${JSON.stringify(profileSummary)}\n\nListings to score:\n${JSON.stringify(compactJobs)}`,
    jsonSchema: {
      type: Type.OBJECT,
      properties: {
        scores: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              index: { type: Type.INTEGER },
              match_score: { type: Type.INTEGER },
              match_reason: { type: Type.STRING },
              matched_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              missing_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              is_internship: { type: Type.BOOLEAN },
              accepts_mbo: { type: Type.STRING, enum: ["yes", "no", "unknown"] },
              mbo_notes: { type: Type.STRING },
            },
            required: [
              "index",
              "match_score",
              "match_reason",
              "matched_skills",
              "missing_skills",
              "is_internship",
              "accepts_mbo",
              "mbo_notes",
            ],
          },
        },
      },
      required: ["scores"],
    },
    schema: batchScoreSchema,
  });

  return result.scores;
}

// ---------------------------------------------------------------------------
// 3. Company Research 9-Field Dossier
// ---------------------------------------------------------------------------

const dossierSchema = z.object({
  companyOverview: z.string().min(1),
  techStack: z.array(z.string()).default([]),
  culture: z.array(z.string()).default([]),
  whyThisRole: z.string().min(1),
  yourEdge: z.array(z.string()).default([]),
  gapsToAddress: z.array(z.string()).default([]),
  smartQuestions: z.array(z.string()).default([]),
  interviewPrep: z.array(z.string()).default([]),
  sources: z.array(z.string()).default([]),
});

export async function generateCompanyDossier(
  profile: Partial<Profile> | null,
  job: Pick<Job, "company" | "title" | "location" | "about_role" | "matched_skills" | "missing_skills">,
  researchPages: Array<{ url: string; title?: string; text: string }>,
  usageContext?: GeminiUsageContext,
): Promise<CompanyResearchDossier> {
  const sourceUrls = researchPages.map((p) => p.url);
  const pageContext = researchPages
    .map(
      (p) =>
        `URL: ${p.url}\nTITLE: ${p.title ?? ""}\nCONTENT:\n${p.text.slice(0, 3500)}`,
    )
    .join("\n\n---\n\n");

  const dossier = await generateStructuredJson({
    usageContext,
    systemInstruction:
      "You create concise, grounded 9-field company research dossiers for job applicants in the Netherlands. Only reference facts supported by the provided company pages and job description; if a detail is unavailable, say so honestly instead of inventing facts. Tailor yourEdge, gapsToAddress, smartQuestions, and interviewPrep specifically to the candidate's profile.",
    prompt: `Candidate profile:\n${JSON.stringify({
      current_title: profile?.current_title ?? null,
      education_track: profile?.education_track ?? null,
      seeking_internship: profile?.seeking_internship ?? false,
      skills: (profile?.skills ?? []).slice(0, 25),
      work_experience: (profile?.work_experience ?? []).slice(0, 4).map((w) => ({
        company: w.company,
        title: w.title,
      })),
    })}\n\nTarget job:\n${JSON.stringify({
      company: job.company,
      title: job.title,
      location: job.location,
      about_role: (job.about_role ?? "").slice(0, 2000),
      matched_skills: job.matched_skills,
      missing_skills: job.missing_skills,
    })}\n\nCompany web pages:\n${pageContext || "No public website pages could be fetched; base the dossier strictly on the job description."}`,
    jsonSchema: {
      type: Type.OBJECT,
      properties: {
        companyOverview: { type: Type.STRING },
        techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
        culture: { type: Type.ARRAY, items: { type: Type.STRING } },
        whyThisRole: { type: Type.STRING },
        yourEdge: { type: Type.ARRAY, items: { type: Type.STRING } },
        gapsToAddress: { type: Type.ARRAY, items: { type: Type.STRING } },
        smartQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        interviewPrep: { type: Type.ARRAY, items: { type: Type.STRING } },
        sources: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "companyOverview",
        "techStack",
        "culture",
        "whyThisRole",
        "yourEdge",
        "gapsToAddress",
        "smartQuestions",
        "interviewPrep",
        "sources",
      ],
    },
    schema: dossierSchema,
  });

  return {
    ...dossier,
    sources: dossier.sources.length > 0 ? dossier.sources : sourceUrls,
  };
}

// ---------------------------------------------------------------------------
// 4. Tailored Resume PDF & Cover Letter
// ---------------------------------------------------------------------------

const resumeWorkItemSchema = z.object({
  company: z.string(),
  title: z.string(),
  start_date: z.string().default(""),
  end_date: z.string().nullable().optional(),
  is_current: z.boolean().default(false),
  bullets: z.array(z.string()).default([]),
});

const baseResumeSchema = z.object({
  summary: z.string().min(1),
  work_experience: z.array(resumeWorkItemSchema).default([]),
});

export type GeneratedBaseResume = z.infer<typeof baseResumeSchema>;

export async function generateBaseResumeContent(
  profile: Profile,
  usageContext?: GeminiUsageContext,
): Promise<GeneratedBaseResume> {
  return generateStructuredJson({
    usageContext,
    systemInstruction:
      "You polish a candidate's base resume into crisp, ATS-friendly A4 content. Keep EVERY company, job title, and date strictly identical to the provided profile—never fabricate employers, titles, metrics, or skills.",
    prompt: `Profile:\n${JSON.stringify({
      full_name: profile.full_name,
      current_title: profile.current_title,
      experience_level: profile.experience_level,
      years_experience: profile.years_experience,
      education_track: profile.education_track,
      seeking_internship: profile.seeking_internship,
      skills: profile.skills,
      education: profile.education,
      work_experience: profile.work_experience ?? [],
    })}`,
    jsonSchema: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        work_experience: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              company: { type: Type.STRING },
              title: { type: Type.STRING },
              start_date: { type: Type.STRING },
              end_date: { type: Type.STRING, nullable: true },
              is_current: { type: Type.BOOLEAN },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["company", "title", "start_date", "is_current", "bullets"],
          },
        },
      },
      required: ["summary", "work_experience"],
    },
    schema: baseResumeSchema,
  });
}

const tailoredApplicationSchema = z.object({
  summary: z.string().min(1),
  work_experience: z.array(resumeWorkItemSchema).default([]),
  cover_letter: z.string().min(1),
  tailored_match_score: z.number().min(0).max(100),
});

export type GeneratedTailoredApplication = z.infer<
  typeof tailoredApplicationSchema
>;

export async function generateTailoredApplication(
  profile: Profile,
  job: Job,
  usageContext?: GeminiUsageContext,
): Promise<GeneratedTailoredApplication> {
  const tone = profile.cover_letter_tone ?? "Warm & Direct";

  return generateStructuredJson({
    usageContext,
    systemInstruction:
      "You tailor a candidate's resume summary, work experience bullets, and cover letter for a specific Netherlands job posting. NEVER fabricate employers, job titles, dates, degrees, or experience the candidate does not have. Keep bullets punchy and achievement-oriented. Write the cover letter in the same language as the job description if clearly Dutch, otherwise English, using the requested tone. Keep the cover letter concise (3-4 short paragraphs).",
    prompt: `Requested cover letter tone: ${tone}\n\nCandidate profile:\n${JSON.stringify({
      full_name: profile.full_name,
      current_title: profile.current_title,
      experience_level: profile.experience_level,
      years_experience: profile.years_experience,
      education_track: profile.education_track,
      seeking_internship: profile.seeking_internship,
      skills: profile.skills,
      education: profile.education,
      work_experience: profile.work_experience ?? [],
    })}\n\nTarget job:\n${JSON.stringify({
      title: job.title,
      company: job.company,
      location: job.location,
      is_internship: job.is_internship,
      accepts_mbo: job.accepts_mbo,
      about_role: (job.about_role ?? "").slice(0, 3000),
      matched_skills: job.matched_skills,
      missing_skills: job.missing_skills,
      current_match_score: job.match_score,
    })}`,
    jsonSchema: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        work_experience: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              company: { type: Type.STRING },
              title: { type: Type.STRING },
              start_date: { type: Type.STRING },
              end_date: { type: Type.STRING, nullable: true },
              is_current: { type: Type.BOOLEAN },
              bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["company", "title", "start_date", "is_current", "bullets"],
          },
        },
        cover_letter: { type: Type.STRING },
        tailored_match_score: { type: Type.INTEGER },
      },
      required: ["summary", "work_experience", "cover_letter", "tailored_match_score"],
    },
    schema: tailoredApplicationSchema,
  });
}

// ---------------------------------------------------------------------------
// 5. Live Google Search Grounding for Direct Apply Links
// ---------------------------------------------------------------------------

export type GroundedJobSearchResult = {
  summary: string;
  citations: Array<{ title: string; url: string }>;
};

export async function findLiveJobLinksWithGoogleSearch(
  job: { title: string; company: string; location: string | null },
  usageContext?: GeminiUsageContext,
): Promise<GroundedJobSearchResult> {
  const ai = getClient();
  const model = getGeminiModel();

  if (usageContext) {
    const dailyLimit = getFreeDailyRequestLimit();
    const today = await getTodayGeminiUsage(
      usageContext.supabase,
      usageContext.userId,
    );
    if (today.requestsToday >= dailyLimit) {
      throw new GeminiRateLimitError(
        `Daily free-tier safety limit (${dailyLimit} requests/day) reached. Resets at midnight PT.`,
      );
    }
  }

  try {
    const interaction = await ai.interactions.create({
      model,
      system_instruction:
        "You help a job seeker in the Netherlands find direct, currently open places to apply for a specific job. Use Google Search to locate the exact posting on the employer's own careers site and major Dutch job boards (Indeed NL, Nationale Vacaturebank, Jobbird, Werkzoeken.nl, Magnet.me, Stage.nl, etc.). Reply in 1-2 short, honest sentences stating whether the job appears currently open and which sites have it.",
      input: `Find live application links for this Netherlands job:\nTitle: ${job.title}\nCompany: ${job.company}\nLocation: ${job.location ?? "Netherlands"}`,
      tools: [{ type: "google_search" }],
      store: false,
    });

    if (usageContext) {
      const inputTokens = interaction.usage?.total_input_tokens ?? 0;
      const outputTokens = interaction.usage?.total_output_tokens ?? 0;
      const totalTokens =
        interaction.usage?.total_tokens ?? inputTokens + outputTokens;
      await recordGeminiUsage(usageContext.supabase, usageContext.userId, {
        model,
        feature: usageContext.feature,
        inputTokens,
        outputTokens,
        totalTokens,
        status: "ok",
      });
    }

    const seen = new Set<string>();
    const citations: Array<{ title: string; url: string }> = [];

    for (const step of interaction.steps ?? []) {
      if (step.type !== "model_output") continue;
      for (const item of step.content ?? []) {
        if (item.type !== "text" || !Array.isArray(item.annotations)) continue;
        for (const ann of item.annotations) {
          if (
            ann.type === "url_citation" &&
            typeof ann.url === "string" &&
            ann.url.startsWith("http") &&
            !seen.has(ann.url)
          ) {
            seen.add(ann.url);
            citations.push({
              title:
                typeof ann.title === "string" && ann.title.trim()
                  ? ann.title.trim()
                  : ann.url,
              url: ann.url,
            });
            if (citations.length >= 8) break;
          }
        }
        if (citations.length >= 8) break;
      }
      if (citations.length >= 8) break;
    }

    return {
      summary: interaction.output_text?.trim() ?? "",
      citations,
    };
  } catch (error) {
    if (error instanceof GeminiConfigError) throw error;
    if (isRateLimitError(error)) {
      if (usageContext) {
        await recordGeminiUsage(usageContext.supabase, usageContext.userId, {
          model,
          feature: usageContext.feature,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          status: "rate_limited",
        });
      }
      throw new GeminiRateLimitError();
    }
    if (usageContext) {
      await recordGeminiUsage(usageContext.supabase, usageContext.userId, {
        model,
        feature: usageContext.feature,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        status: "error",
      });
    }
    throw error;
  }
}
