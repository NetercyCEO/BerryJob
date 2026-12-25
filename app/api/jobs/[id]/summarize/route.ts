import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import {
  GeminiConfigError,
  GeminiRateLimitError,
  summarizeJobDescription,
} from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";
import type { Job } from "@/types";

type Context = {
  params: Promise<{ id: string }>;
};

type JobSummaryRow = Pick<
  Job,
  | "id"
  | "title"
  | "company"
  | "location"
  | "salary"
  | "about_role"
  | "about_company"
  | "responsibilities"
  | "requirements"
  | "nice_to_have"
  | "benefits"
>;

export async function POST(
  _req: NextRequest,
  context: Context,
): Promise<NextResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    const supabase = await createClient();

    const { data: job, error: jobError } = await supabase
      .from("jobs")
      .select(
        "id, title, company, location, salary, about_role, about_company, responsibilities, requirements, nice_to_have, benefits",
      )
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle<JobSummaryRow>();

    if (jobError || !job) {
      return NextResponse.json(
        { success: false, error: "Job not found." },
        { status: 404 },
      );
    }

    const hasExistingSummary =
      Boolean(job.about_company?.trim()) ||
      (job.responsibilities?.length ?? 0) > 0 ||
      (job.requirements?.length ?? 0) > 0;

    if (hasExistingSummary) {
      return NextResponse.json({
        success: true,
        data: {
          summary: job.about_company,
          responsibilities: job.responsibilities ?? [],
          requirements: job.requirements ?? [],
          niceToHave: job.nice_to_have ?? [],
          benefits: job.benefits ?? [],
        },
      });
    }

    if (!job.about_role?.trim()) {
      return NextResponse.json(
        { success: false, error: "No job description available to summarize." },
        { status: 400 },
      );
    }

    const result = await summarizeJobDescription(job, {
      supabase,
      userId: user.id,
      feature: "job_summary",
    });

    const { error: updateError } = await supabase
      .from("jobs")
      .update({
        about_company: result.role_summary,
        responsibilities: result.responsibilities,
        requirements: result.requirements,
        nice_to_have: result.nice_to_have,
        benefits: result.benefits,
      })
      .eq("id", id)
      .eq("user_id", user.id);

    if (updateError) {
      console.error("[api/jobs/summarize] update", updateError);
      return NextResponse.json(
        { success: false, error: "Failed to save job summary." },
        { status: 500 },
      );
    }

    revalidatePath(`/find-jobs/${id}`);
    return NextResponse.json({
      success: true,
      data: {
        summary: result.role_summary,
        responsibilities: result.responsibilities,
        requirements: result.requirements,
        niceToHave: result.nice_to_have,
        benefits: result.benefits,
      },
    });
  } catch (error) {
    if (error instanceof GeminiConfigError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 503 },
      );
    }
    if (error instanceof GeminiRateLimitError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 429 },
      );
    }
    console.error("[api/jobs/summarize]", error);
    return NextResponse.json(
      { success: false, error: "Could not summarize this job right now." },
      { status: 500 },
    );
  }
}
