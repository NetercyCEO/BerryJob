import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { fetchCompanyPages } from "@/lib/company-scraper";
import {
  GeminiConfigError,
  GeminiRateLimitError,
  generateCompanyDossier,
} from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";
import type { Job, Profile } from "@/types";

type Context = {
  params: Promise<{ id: string }>;
};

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

    const [{ data: job, error: jobError }, { data: profile }] =
      await Promise.all([
        supabase
          .from("jobs")
          .select("*")
          .eq("id", id)
          .eq("user_id", user.id)
          .maybeSingle<Job>(),
        supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle<Profile>(),
      ]);

    if (jobError || !job) {
      return NextResponse.json(
        { success: false, error: "Job not found." },
        { status: 404 },
      );
    }

    const researchPages = await fetchCompanyPages(job);
    const dossier = await generateCompanyDossier(
      profile,
      job,
      researchPages.pages.map((p) => ({
        url: p.url,
        title: p.title,
        text: p.excerpt,
      })),
      { supabase, userId: user.id, feature: "company_research" },
    );

    const updatePatch: Record<string, unknown> = { company_research: dossier };
    if (job.application_status === "new") {
      updatePatch.application_status = "saved";
    }

    const { error: updateError } = await supabase
      .from("jobs")
      .update(updatePatch)
      .eq("id", id)
      .eq("user_id", user.id);

    if (updateError) {
      console.error("[api/jobs/research] update", updateError);
      return NextResponse.json(
        { success: false, error: "Failed to save company research." },
        { status: 500 },
      );
    }

    await supabase.from("agent_logs").insert({
      user_id: user.id,
      job_id: id,
      level: "success",
      message: `Generated company research dossier for ${job.company ?? "company"}.`,
    });

    revalidatePath(`/find-jobs/${id}`);
    return NextResponse.json({
      success: true,
      data: { research: dossier },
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
    console.error("[api/jobs/research]", error);
    return NextResponse.json(
      { success: false, error: "Company research failed. Please try again." },
      { status: 500 },
    );
  }
}
