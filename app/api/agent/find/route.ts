import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  evaluateJobBaseline,
  formatAdzunaSalary,
  searchNlJobs,
} from "@/lib/adzuna";
import { getCurrentUser } from "@/lib/auth";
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
      .select("skills, education_track, seeking_internship")
      .eq("id", user.id)
      .maybeSingle<Pick<Profile, "skills" | "education_track" | "seeking_internship">>();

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

    const listings = await searchNlJobs({
      jobTitle,
      location,
      internshipOnly,
      mboOnly,
      resultsPerPage: 10,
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
            "No Netherlands listings matched that search. Try a broader title or city.",
        },
      });
    }

    const scoreProfile = profile ?? {
      skills: [],
      education_track: null,
      seeking_internship: internshipOnly,
    };

    const records = listings.map((job) => {
      const evaluation = evaluateJobBaseline(job, scoreProfile);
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
        is_internship: evaluation.isInternship,
        accepts_mbo: evaluation.acceptsMbo,
        mbo_notes: evaluation.mboNotes,
        about_role: job.description,
        match_score: evaluation.matchScore,
        match_reason: evaluation.matchReason,
        matched_skills: evaluation.matchedSkills,
        missing_skills: evaluation.missingSkills,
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
        : `Found ${savedJobs.length} Netherlands job${savedJobs.length === 1 ? "" : "s"}. Ask Muse to refine scoring if needed.`;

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
