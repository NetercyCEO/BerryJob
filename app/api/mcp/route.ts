import React from "react";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
// Import from lib directly to avoid pdf-parse's index.js debug block.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse/lib/pdf-parse.js") as (
  buf: Buffer,
) => Promise<{ text: string }>;

import { ResumePDF, type GeneratedResumeContent } from "@/app/api/resume/generate/ResumePDF";
import { formatAdzunaSalary, searchNlJobs } from "@/lib/adzuna";
import { fetchCompanyPages } from "@/lib/company-scraper";
import { calculateCompletion } from "@/lib/profile-utils";
import type { Profile } from "@/types";

const PROTOCOL_VERSION = "2025-06-18";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Accept",
};

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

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

const TOOL_DEFINITIONS = [
  {
    name: "get_profile_and_resume",
    description:
      "Read the user's NikooJob profile and extract plain text from their uploaded base resume PDF.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "update_profile",
    description:
      "Update the user's NikooJob profile fields (including Netherlands education_track MBO/HBO/WO/Other, seeking_internship, job_titles_seeking, skills, work_experience, education).",
    annotations: { readOnlyHint: false },
    inputSchema: {
      type: "object",
      properties: {
        full_name: { type: "string" },
        phone: { type: "string" },
        location: { type: "string" },
        current_title: { type: "string" },
        experience_level: { type: "string" },
        years_experience: { type: "number" },
        education_track: { type: "string", enum: ["MBO", "HBO", "WO", "Other"] },
        seeking_internship: { type: "boolean" },
        skills: { type: "array", items: { type: "string" } },
        industries: { type: "array", items: { type: "string" } },
        job_titles_seeking: { type: "array", items: { type: "string" } },
        preferred_locations: { type: "array", items: { type: "string" } },
        remote_preference: { type: "string" },
        salary_expectation: { type: "string" },
        cover_letter_tone: { type: "string" },
        portfolio_url: { type: "string" },
        work_authorization: { type: "string" },
        education: {
          type: "object",
          properties: {
            degree: { type: ["string", "null"] },
            field: { type: ["string", "null"] },
            institution: { type: ["string", "null"] },
            graduation_year: { type: ["string", "null"] },
          },
        },
        work_experience: {
          type: "array",
          items: {
            type: "object",
            properties: {
              company: { type: "string" },
              title: { type: "string" },
              start_date: { type: "string" },
              end_date: { type: ["string", "null"] },
              is_current: { type: "boolean" },
              responsibilities: { type: "string" },
            },
          },
        },
      },
    },
  },
  {
    name: "search_nl_jobs",
    description:
      "Search Adzuna Netherlands (nl) job and internship listings. Defaults jobTitle to the user's resume-synced job_titles_seeking or current_title.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: {
        jobTitle: { type: "string" },
        location: { type: "string" },
        internshipOnly: { type: "boolean" },
        mboOnly: { type: "boolean" },
        resultsPerPage: { type: "number" },
      },
    },
  },
  {
    name: "save_scored_jobs",
    description:
      "Save Muse-scored Netherlands jobs and MBO internship classifications to the user's NikooJob database.",
    annotations: { readOnlyHint: false },
    inputSchema: {
      type: "object",
      required: ["jobs"],
      properties: {
        jobTitleSearched: { type: "string" },
        locationSearched: { type: "string" },
        internshipOnly: { type: "boolean" },
        mboOnly: { type: "boolean" },
        jobs: {
          type: "array",
          items: {
            type: "object",
            required: ["title", "company", "match_score"],
            properties: {
              title: { type: "string" },
              company: { type: "string" },
              location: { type: "string" },
              salary: { type: ["string", "null"] },
              job_type: { type: "string" },
              source_url: { type: "string" },
              external_apply_url: { type: "string" },
              about_role: { type: "string" },
              is_internship: { type: "boolean" },
              accepts_mbo: { type: "string", enum: ["yes", "no", "unknown"] },
              mbo_notes: { type: "string" },
              match_score: { type: "number" },
              match_reason: { type: "string" },
              matched_skills: { type: "array", items: { type: "string" } },
              missing_skills: { type: "array", items: { type: "string" } },
            },
          },
        },
      },
    },
  },
  {
    name: "list_jobs",
    description: "List and filter the user's saved NikooJob listings.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      properties: {
        search: { type: "string" },
        matchFilter: { type: "string", enum: ["all", "high", "low"] },
        internshipOnly: { type: "boolean" },
        mboFilter: { type: "string", enum: ["all", "yes", "no", "unknown"] },
        status: {
          type: "string",
          enum: ["new", "saved", "applied", "interview", "offer", "rejected"],
        },
        limit: { type: "number" },
      },
    },
  },
  {
    name: "fetch_company_pages",
    description:
      "Fetch public homepage and up to 3 internal sub-pages (about, over-ons, blog, engineering, product, careers) for a saved job so Muse can synthesize a 9-field research dossier.",
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: "object",
      required: ["jobId"],
      properties: {
        jobId: { type: "string" },
      },
    },
  },
  {
    name: "save_company_research",
    description:
      "Save a structured 9-field CompanyResearchDossier JSON object onto a specific job record.",
    annotations: { readOnlyHint: false },
    inputSchema: {
      type: "object",
      required: ["jobId", "dossier"],
      properties: {
        jobId: { type: "string" },
        dossier: {
          type: "object",
          required: ["companyOverview", "whyThisRole"],
          properties: {
            companyOverview: { type: "string" },
            techStack: { type: "array", items: { type: "string" } },
            culture: { type: "array", items: { type: "string" } },
            whyThisRole: { type: "string" },
            yourEdge: { type: "array", items: { type: "string" } },
            gapsToAddress: { type: "array", items: { type: "string" } },
            smartQuestions: { type: "array", items: { type: "string" } },
            interviewPrep: { type: "array", items: { type: "string" } },
            sources: { type: "array", items: { type: "string" } },
          },
        },
      },
    },
  },
  {
    name: "generate_resume_pdf",
    description:
      "Render an A4 resume PDF (base or per-job tailored) from Muse's summary and bullets, upload it to Supabase Storage, and optionally save a tailored cover_letter and tailored_match_score.",
    annotations: { readOnlyHint: false },
    inputSchema: {
      type: "object",
      required: ["summary", "work_experience"],
      properties: {
        jobId: { type: "string" },
        summary: { type: "string" },
        work_experience: {
          type: "array",
          items: {
            type: "object",
            required: ["company", "title", "bullets"],
            properties: {
              company: { type: "string" },
              title: { type: "string" },
              start_date: { type: "string" },
              end_date: { type: ["string", "null"] },
              is_current: { type: "boolean" },
              bullets: { type: "array", items: { type: "string" } },
            },
          },
        },
        cover_letter: { type: "string" },
        tailored_match_score: { type: "number" },
      },
    },
  },
  {
    name: "update_application_status",
    description:
      "Move a saved job to a Kanban status (new, saved, applied, interview, offer, rejected) and optionally save notes.",
    annotations: { readOnlyHint: false },
    inputSchema: {
      type: "object",
      required: ["jobId", "status"],
      properties: {
        jobId: { type: "string" },
        status: {
          type: "string",
          enum: ["new", "saved", "applied", "interview", "offer", "rejected"],
        },
        notes: { type: "string" },
      },
    },
  },
];

function createResumeDocument(
  profile: Profile,
  generated: GeneratedResumeContent,
): React.ReactElement<DocumentProps> {
  return React.createElement(ResumePDF, {
    profile,
    generated,
  }) as unknown as React.ReactElement<DocumentProps>;
}

function jsonRpcResult(id: string | number | null | undefined, result: unknown) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, result },
    { headers: CORS_HEADERS },
  );
}

function jsonRpcError(
  id: string | number | null | undefined,
  code: number,
  message: string,
  status = 200,
) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id ?? null, error: { code, message } },
    { status, headers: CORS_HEADERS },
  );
}

export async function OPTIONS(): Promise<NextResponse> {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    {
      name: "nikoojob-mcp",
      version: "1.0.0",
      transport: "streamable-http",
      auth: "oauth2.1-bearer",
    },
    { headers: CORS_HEADERS },
  );
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const origin = request.nextUrl.origin;
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  const wwwAuthenticate = `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource", scope="openid email profile"`;

  if (!token) {
    return NextResponse.json(
      { error: "Authorization Bearer token required" },
      {
        status: 401,
        headers: { ...CORS_HEADERS, "WWW-Authenticate": wwwAuthenticate },
      },
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return jsonRpcError(null, -32603, "Supabase is not configured.", 500);
  }

  const supabase = createSupabaseClient(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) {
    return NextResponse.json(
      { error: "Invalid or expired Bearer token" },
      {
        status: 401,
        headers: { ...CORS_HEADERS, "WWW-Authenticate": wwwAuthenticate },
      },
    );
  }

  const user = userData.user;

  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    return jsonRpcError(null, -32700, "Parse error", 400);
  }

  const { id, method, params } = body;

  if (method === "notifications/initialized") {
    return new NextResponse(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "initialize") {
    return jsonRpcResult(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: {} },
      serverInfo: { name: "nikoojob-mcp", version: "1.0.0" },
    });
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_DEFINITIONS });
  }

  if (method !== "tools/call") {
    return jsonRpcError(id, -32601, `Method not found: ${String(method)}`);
  }

  const toolName = typeof params?.name === "string" ? params.name : "";
  const args =
    params?.arguments && typeof params.arguments === "object"
      ? (params.arguments as Record<string, unknown>)
      : {};

  try {
    let payload: unknown;

    switch (toolName) {
      case "get_profile_and_resume": {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle<Profile>();

        let resumeText: string | null = null;
        if (profile?.resume_pdf_url) {
          const { data: blob } = await supabase.storage
            .from("resumes")
            .download(profile.resume_pdf_url);
          if (blob) {
            const parsed = await pdfParse(Buffer.from(await blob.arrayBuffer()));
            resumeText = parsed.text.slice(0, 12000);
          }
        }

        payload = { profile, resumeText };
        break;
      }

      case "update_profile": {
        const { data: existing } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle<Profile>();

        const allowedKeys = [
          "full_name",
          "phone",
          "location",
          "current_title",
          "experience_level",
          "years_experience",
          "education_track",
          "seeking_internship",
          "skills",
          "industries",
          "job_titles_seeking",
          "preferred_locations",
          "remote_preference",
          "salary_expectation",
          "cover_letter_tone",
          "portfolio_url",
          "work_authorization",
          "education",
          "work_experience",
        ] as const;

        const patch: Record<string, unknown> = {};
        for (const key of allowedKeys) {
          if (key in args) patch[key] = args[key];
        }

        const merged = { ...(existing ?? {}), ...patch } as Profile;
        const { isComplete } = calculateCompletion({
          full_name: merged.full_name ?? null,
          phone: merged.phone ?? null,
          location: merged.location ?? null,
          current_title: merged.current_title ?? null,
          experience_level: merged.experience_level ?? null,
          years_experience: merged.years_experience ?? null,
          skills: merged.skills ?? [],
          work_experience: merged.work_experience ?? null,
          education: merged.education ?? null,
        });

        const { data: updated, error } = await supabase
          .from("profiles")
          .update({ ...patch, is_complete: isComplete })
          .eq("id", user.id)
          .select("*")
          .single();

        if (error) throw new Error(error.message);
        payload = { profile: updated, isComplete };
        break;
      }

      case "search_nl_jobs": {
        const { data: profile } = await supabase
          .from("profiles")
          .select(
            "current_title, job_titles_seeking, seeking_internship, education_track, preferred_locations",
          )
          .eq("id", user.id)
          .maybeSingle<Profile>();

        const jobTitle =
          typeof args.jobTitle === "string" && args.jobTitle.trim()
            ? args.jobTitle.trim()
            : profile?.job_titles_seeking?.[0] ??
              profile?.current_title ??
              "software developer";
        const location =
          typeof args.location === "string"
            ? args.location.trim()
            : profile?.preferred_locations?.[0] ?? "";
        const internshipOnly =
          typeof args.internshipOnly === "boolean"
            ? args.internshipOnly
            : Boolean(profile?.seeking_internship);
        const mboOnly =
          typeof args.mboOnly === "boolean"
            ? args.mboOnly
            : profile?.education_track === "MBO";
        const resultsPerPage =
          typeof args.resultsPerPage === "number" ? args.resultsPerPage : 10;

        const results = await searchNlJobs({
          jobTitle,
          location,
          internshipOnly,
          mboOnly,
          resultsPerPage,
        });

        payload = {
          query: { jobTitle, location, internshipOnly, mboOnly },
          count: results.length,
          jobs: results.map((j) => ({
            adzunaId: j.id,
            title: j.title,
            company: j.company.display_name,
            location: j.location.display_name,
            salary: formatAdzunaSalary(j),
            job_type: j.contract_type ?? "fulltime",
            description: j.description,
            source_url: j.redirect_url,
            external_apply_url: j.redirect_url,
          })),
        };
        break;
      }

      case "save_scored_jobs": {
        const rawJobs = Array.isArray(args.jobs) ? args.jobs : [];
        if (rawJobs.length === 0) {
          throw new Error("jobs array must not be empty");
        }

        const { data: run, error: runErr } = await supabase
          .from("agent_runs")
          .insert({
            user_id: user.id,
            status: "completed",
            job_title_searched:
              typeof args.jobTitleSearched === "string"
                ? args.jobTitleSearched
                : null,
            location_searched:
              typeof args.locationSearched === "string"
                ? args.locationSearched
                : null,
            internship_only: Boolean(args.internshipOnly),
            mbo_only: Boolean(args.mboOnly),
            jobs_found: rawJobs.length,
            completed_at: new Date().toISOString(),
          })
          .select("id")
          .single<{ id: string }>();

        if (runErr || !run) throw new Error(runErr?.message ?? "Failed to create run");

        const rows = rawJobs.map((item) => {
          const j = item as Record<string, unknown>;
          return {
            user_id: user.id,
            run_id: run.id,
            source: "search",
            title: typeof j.title === "string" ? j.title : "Untitled Role",
            company: typeof j.company === "string" ? j.company : "Unknown",
            location: typeof j.location === "string" ? j.location : null,
            salary: typeof j.salary === "string" ? j.salary : null,
            job_type: typeof j.job_type === "string" ? j.job_type : "fulltime",
            source_url: typeof j.source_url === "string" ? j.source_url : null,
            external_apply_url:
              typeof j.external_apply_url === "string"
                ? j.external_apply_url
                : null,
            about_role: typeof j.about_role === "string" ? j.about_role : null,
            is_internship: Boolean(j.is_internship),
            accepts_mbo:
              j.accepts_mbo === "yes" || j.accepts_mbo === "no"
                ? j.accepts_mbo
                : "unknown",
            mbo_notes: typeof j.mbo_notes === "string" ? j.mbo_notes : null,
            match_score:
              typeof j.match_score === "number"
                ? Math.max(0, Math.min(100, Math.round(j.match_score)))
                : 0,
            match_reason:
              typeof j.match_reason === "string" ? j.match_reason : null,
            matched_skills: Array.isArray(j.matched_skills) ? j.matched_skills : [],
            missing_skills: Array.isArray(j.missing_skills) ? j.missing_skills : [],
            found_at: new Date().toISOString(),
          };
        });

        const { data: saved, error: insertErr } = await supabase
          .from("jobs")
          .insert(rows)
          .select("id, title, company, match_score, is_internship, accepts_mbo");

        if (insertErr) throw new Error(insertErr.message);
        payload = { runId: run.id, savedCount: saved?.length ?? 0, jobs: saved };
        break;
      }

      case "list_jobs": {
        let query = supabase
          .from("jobs")
          .select(
            "id, title, company, location, salary, match_score, is_internship, accepts_mbo, application_status, is_tailored, found_at",
          )
          .eq("user_id", user.id)
          .order("match_score", { ascending: false, nullsFirst: false });

        if (args.matchFilter === "high") query = query.gte("match_score", 70);
        if (args.matchFilter === "low") query = query.lt("match_score", 70);
        if (args.internshipOnly === true) query = query.eq("is_internship", true);
        if (
          args.mboFilter === "yes" ||
          args.mboFilter === "no" ||
          args.mboFilter === "unknown"
        ) {
          query = query.eq("accepts_mbo", args.mboFilter);
        }
        if (typeof args.status === "string") {
          query = query.eq("application_status", args.status);
        }
        if (typeof args.search === "string" && args.search.trim()) {
          const s = args.search.trim();
          query = query.or(`title.ilike.%${s}%,company.ilike.%${s}%`);
        }

        const limit = typeof args.limit === "number" ? Math.min(args.limit, 50) : 20;
        const { data, error } = await query.limit(limit);
        if (error) throw new Error(error.message);
        payload = { count: data?.length ?? 0, jobs: data ?? [] };
        break;
      }

      case "fetch_company_pages": {
        const jobId = typeof args.jobId === "string" ? args.jobId : "";
        if (!jobId) throw new Error("jobId is required");

        const { data: job, error } = await supabase
          .from("jobs")
          .select("id, company, title, about_role, external_apply_url, source_url")
          .eq("id", jobId)
          .eq("user_id", user.id)
          .maybeSingle();

        if (error || !job) throw new Error("Job not found");
        const researchPages = await fetchCompanyPages(job);
        payload = { job, researchPages };
        break;
      }

      case "save_company_research": {
        const jobId = typeof args.jobId === "string" ? args.jobId : "";
        if (!jobId) throw new Error("jobId is required");

        const validated = dossierSchema.parse(args.dossier);
        const { data, error } = await supabase
          .from("jobs")
          .update({ company_research: validated })
          .eq("id", jobId)
          .eq("user_id", user.id)
          .select("id, company")
          .single();

        if (error || !data) throw new Error(error?.message ?? "Failed to save dossier");

        await supabase.from("agent_logs").insert({
          user_id: user.id,
          job_id: jobId,
          level: "success",
          message: `Muse saved company research dossier for ${data.company ?? "company"}.`,
        });

        payload = { success: true, jobId, company: data.company };
        break;
      }

      case "generate_resume_pdf": {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle<Profile>();

        if (!profile) throw new Error("Profile not found");

        const content: GeneratedResumeContent = {
          summary: String(args.summary ?? ""),
          work_experience: (Array.isArray(args.work_experience)
            ? args.work_experience
            : []
          ).map((item) => {
            const w = item as Record<string, unknown>;
            return {
              company: String(w.company ?? ""),
              title: String(w.title ?? ""),
              start_date: String(w.start_date ?? ""),
              end_date: typeof w.end_date === "string" ? w.end_date : null,
              is_current: Boolean(w.is_current),
              bullets: Array.isArray(w.bullets)
                ? w.bullets.map(String)
                : [],
            };
          }),
        };

        const buffer = await renderToBuffer(createResumeDocument(profile, content));
        const jobId = typeof args.jobId === "string" && args.jobId ? args.jobId : null;
        const path = jobId
          ? `${user.id}/${jobId}-tailored.pdf`
          : `${user.id}/resume.pdf`;

        const { error: uploadErr } = await supabase.storage
          .from("resumes")
          .upload(path, new Uint8Array(buffer), {
            contentType: "application/pdf",
            upsert: true,
          });
        if (uploadErr) throw new Error(uploadErr.message);

        if (jobId) {
          const updatePatch: Record<string, unknown> = {
            tailored_resume_url: path,
            is_tailored: true,
          };
          if (typeof args.cover_letter === "string") {
            updatePatch.cover_letter = args.cover_letter;
          }
          if (typeof args.tailored_match_score === "number") {
            updatePatch.tailored_match_score = Math.max(
              0,
              Math.min(100, Math.round(args.tailored_match_score)),
            );
          }

          const { error: jobErr } = await supabase
            .from("jobs")
            .update(updatePatch)
            .eq("id", jobId)
            .eq("user_id", user.id);
          if (jobErr) throw new Error(jobErr.message);

          payload = {
            success: true,
            path,
            downloadUrl: `${origin}/api/resume/download?type=tailored&jobId=${jobId}`,
          };
        } else {
          await supabase
            .from("profiles")
            .update({ resume_pdf_url: path })
            .eq("id", user.id);

          payload = {
            success: true,
            path,
            downloadUrl: `${origin}/api/resume/download?type=base`,
          };
        }
        break;
      }

      case "update_application_status": {
        const jobId = typeof args.jobId === "string" ? args.jobId : "";
        const status = typeof args.status === "string" ? args.status : "";
        if (!jobId || !status) throw new Error("jobId and status are required");

        const patch: Record<string, unknown> = { application_status: status };
        if (status === "applied") {
          patch.applied_at = new Date().toISOString();
        }
        if (typeof args.notes === "string") {
          patch.notes = args.notes;
        }

        const { data, error } = await supabase
          .from("jobs")
          .update(patch)
          .eq("id", jobId)
          .eq("user_id", user.id)
          .select("id, company, title, application_status")
          .single();

        if (error) throw new Error(error.message);
        payload = { success: true, job: data };
        break;
      }

      default:
        return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
    }

    return jsonRpcResult(id, {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
    });
  } catch (error) {
    console.error(`[api/mcp] ${toolName}`, error);
    return jsonRpcResult(id, {
      isError: true,
      content: [
        {
          type: "text",
          text:
            error instanceof Error
              ? error.message
              : "Tool execution failed.",
        },
      ],
    });
  }
}
