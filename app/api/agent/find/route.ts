import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  evaluateJobBaseline,
  formatAdzunaSalary,
  searchNlJobs,
} from "@/lib/adzuna";
import { getCurrentUser } from "@/lib/auth";
import { isGeminiConfigured, scoreJobsBatch } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";
import { MATCH_THRESHOLD } from "@/lib/utils";
import type { Job, Profile } from "@/types";

const requestSchema = z.object({
  jobTitle: z.string().trim().min(1, "Job title is required"),
  location: z.string().trim().optional().default(""),
  internshipOnly: z.boolean().optional().default(false),
  mboOnly: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  let parsedBody;
  try {
    const raw = await req.json();
    parsedBody = requestSchema.safeParse(raw);
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request body" },
      { status: 400 },
    );
  }

  if (!parsedBody.success) {
    return NextResponse.json(
      { success: false, error: "Please enter a job title to search." },
      { status: 400 },
    );
  }

  const { jobTitle, location, internshipOnly, mboOnly } = parsedBody.data;
  const supabase = await createClient();
  let runId: string | null = null;

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select(
        "current_title, experience_level, years_experience, skills, industries, job_titles_seeking, education_track, seeking_internship, education, preferred_locations",
      )
      .eq("id", user.id)
      .maybeSingle<Partial<Profile>>();

    const { data: run, error: runError } = await supabase
      .from("agent_runs")
      .insert({
        user_id: user.id,
        status: "running",
        job_title_searched: jobTitle,
        location_searched: location || null,
        internship_only: internshipOnly,
        mbo_only: mboOnly,
        jobs_found: 0,
        started_at: new Date().toISOString(),
      })
      .select("id")
      .single<{ id: string }>();

    if (runError || !run) {
      console.error("[api/agent/find] create run", runError);
      return NextResponse.json(
        { success: false, error: "Failed to start search run." },
        { status: 500 },
      );
    }

    runId = run.id;

    const rawListings = await searchNlJobs({
      jobTitle,
      location,
      internshipOnly,
      mboOnly,
      resultsPerPage: 10,
    });

    if (rawListings.length === 0) {
      await supabase
        .from("agent_runs")
        .update({
          status: "completed",
          jobs_found: 0,
          completed_at: new Date().toISOString(),
        })
        .eq("id", runId)
        .eq("user_id", user.id);

      return NextResponse.json({
        success: true,
        data: {
          jobs: [],
          successMessage:
            "No fresh open Netherlands listings matched that search. Try a broader title or city.",
        },
      });
    }

    const { data: existingRows } = await supabase
      .from("jobs")
      .select("source_url, title, company")
      .eq("user_id", user.id);

    const existingUrls = new Set(
      (existingRows ?? [])
        .map((r) => r.source_url)
        .filter((u): u is string => typeof u === "string"),
    );

    const makeKey = (title: string | null, company: string | null) =>
      `${(title ?? "").trim().toLowerCase()}::${(company ?? "").trim().toLowerCase()}`;

    const seenKeys = new Set(
      (existingRows ?? []).map((r) => makeKey(r.title, r.company)),
    );

    const listings = rawListings.filter((job) => {
      const key = makeKey(job.title, job.company.display_name);
      if (existingUrls.has(job.redirect_url) || seenKeys.has(key)) {
        return false;
      }
      seenKeys.add(key);
      return true;
    });

    if (listings.length === 0) {
      await supabase
        .from("agent_runs")
        .update({
          status: "completed",
          jobs_found: 0,
          completed_at: new Date().toISOString(),
        })
        .eq("id", runId)
        .eq("user_id", user.id);

      return NextResponse.json({
        success: true,
        data: {
          jobs: [],
          successMessage:
            "All fresh Netherlands listings for this search are already in your list.",
        },
      });
    }

    const scoreProfile = {
      skills: profile?.skills ?? [],
      education_track: profile?.education_track ?? null,
      seeking_internship: profile?.seeking_internship ?? internshipOnly,
    };

    const baselineEvaluations = listings.map((job) =>
      evaluateJobBaseline(job, scoreProfile),
    );

    const aiByIndex = new Map<
      number,
      Awaited<ReturnType<typeof scoreJobsBatch>>[number]
    >();
    if (isGeminiConfigured()) {
      try {
        const aiScores = await scoreJobsBatch(profile ?? {}, listings, {
          supabase,
          userId: user.id,
          feature: "job_scoring",
        });
        for (const item of aiScores) {
          aiByIndex.set(item.index, item);
        }
      } catch (aiErr) {
        console.warn("[api/agent/find] Gemini scoring fallback:", aiErr);
      }
    }

    const records = listings.map((job, idx) => {
      const base = baselineEvaluations[idx];
      const ai = aiByIndex.get(idx);

      return {
        user_id: user.id,
        run_id: runId,
        source: "search" as const,
        source_url: job.redirect_url,
        external_apply_url: job.redirect_url,
        title: job.title,
        company: job.company.display_name,
        location: job.location.display_name,
        salary: formatAdzunaSalary(job),
        job_type: job.contract_type ?? "fulltime",
        is_internship: ai ? ai.is_internship : base.isInternship,
        accepts_mbo: ai ? ai.accepts_mbo : base.acceptsMbo,
        mbo_notes: ai ? ai.mbo_notes : base.mboNotes,
        about_role: job.description,
        about_company: ai?.role_summary?.trim() || null,
        responsibilities: ai?.responsibilities ?? [],
        requirements: ai?.requirements ?? [],
        benefits: ai?.benefits ?? [],
        match_score: ai
          ? Math.max(0, Math.min(100, Math.round(ai.match_score)))
          : base.matchScore,
        match_reason: ai ? ai.match_reason : base.matchReason,
        matched_skills: ai ? ai.matched_skills : base.matchedSkills,
        missing_skills: ai ? ai.missing_skills : base.missingSkills,
        found_at: new Date().toISOString(),
      };
    });

    const { data: inserted, error: insertError } = await supabase
      .from("jobs")
      .insert(records)
      .select();

    if (insertError) {
      console.error("[api/agent/find] insert jobs", insertError);
      throw new Error("Failed to save discovered jobs");
    }

    const savedJobs = (inserted as Job[] | null) ?? [];

    await supabase
      .from("agent_runs")
      .update({
        status: "completed",
        jobs_found: savedJobs.length,
        completed_at: new Date().toISOString(),
      })
      .eq("id", runId)
      .eq("user_id", user.id);

    const highMatchCount = savedJobs.filter(
      (j) => (j.match_score ?? 0) >= MATCH_THRESHOLD,
    ).length;

    const successMessage =
      highMatchCount > 0
        ? `Found ${savedJobs.length} Netherlands jobs and ${highMatchCount} strong match${highMatchCount === 1 ? "" : "es"}.`
        : `Found ${savedJobs.length} Netherlands job${savedJobs.length === 1 ? "" : "s"}.`;

    return NextResponse.json({
      success: true,
      data: { jobs: savedJobs, successMessage },
    });
  } catch (error) {
    console.error("[api/agent/find]", error);

    if (runId) {
      await supabase
        .from("agent_runs")
        .update({ status: "failed", completed_at: new Date().toISOString() })
        .eq("id", runId)
        .eq("user_id", user.id);
    }

    const message =
      error instanceof Error && error.message.includes("Adzuna API credentials")
        ? error.message
        : "Job discovery failed. Please try again.";

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
