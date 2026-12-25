import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
// Import from lib directly to avoid pdf-parse's index.js debug block.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse/lib/pdf-parse.js") as (
  buf: Buffer,
) => Promise<{ text: string }>;

import { getCurrentUser } from "@/lib/auth";
import {
  extractProfileFromResumeText,
  GeminiConfigError,
  GeminiRateLimitError,
} from "@/lib/gemini";
import { calculateCompletion, normalizeProfileUrl } from "@/lib/profile-utils";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export async function POST(): Promise<NextResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const supabase = await createClient();
    const { data: existing, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle<Profile>();

    if (profileError || !existing) {
      return NextResponse.json(
        { success: false, error: "Profile not found." },
        { status: 404 },
      );
    }

    if (!existing.resume_pdf_url) {
      return NextResponse.json(
        { success: false, error: "Please upload a PDF resume first." },
        { status: 400 },
      );
    }

    const { data: blob, error: downloadError } = await supabase.storage
      .from("resumes")
      .download(existing.resume_pdf_url);

    if (downloadError || !blob) {
      console.error("[api/profile/extract] download", downloadError);
      return NextResponse.json(
        { success: false, error: "Could not download your uploaded PDF." },
        { status: 500 },
      );
    }

    const parsed = await pdfParse(Buffer.from(await blob.arrayBuffer()));
    const resumeText = parsed.text.trim();

    if (resumeText.length < 30) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Could not read text from this PDF. Please upload a text-based PDF resume (not a scanned image).",
        },
        { status: 400 },
      );
    }

    const extracted = await extractProfileFromResumeText(
      resumeText.slice(0, 15000),
      { supabase, userId: user.id, feature: "profile_extract" },
    );

    const patch: Partial<Profile> = {};

    if (extracted.full_name?.trim()) patch.full_name = extracted.full_name.trim();
    if (extracted.phone?.trim()) patch.phone = extracted.phone.trim();
    if (extracted.location?.trim()) patch.location = extracted.location.trim();
    if (extracted.current_title?.trim()) {
      patch.current_title = extracted.current_title.trim();
    }
    if (extracted.experience_level?.trim()) {
      patch.experience_level = extracted.experience_level.trim();
    }
    if (
      typeof extracted.years_experience === "number" &&
      !Number.isNaN(extracted.years_experience)
    ) {
      patch.years_experience = Math.max(0, Math.round(extracted.years_experience));
    }
    if (extracted.education_track) {
      patch.education_track = extracted.education_track;
    }
    if (typeof extracted.seeking_internship === "boolean") {
      patch.seeking_internship = extracted.seeking_internship;
    }
    if (extracted.skills.length > 0) patch.skills = extracted.skills;
    if (extracted.industries.length > 0) patch.industries = extracted.industries;
    if (extracted.job_titles_seeking.length > 0) {
      patch.job_titles_seeking = extracted.job_titles_seeking;
    }
    if (extracted.preferred_locations.length > 0) {
      patch.preferred_locations = extracted.preferred_locations;
    }
    if (extracted.portfolio_url?.trim()) {
      patch.portfolio_url = normalizeProfileUrl(extracted.portfolio_url);
    }
    if (extracted.work_authorization?.trim()) {
      patch.work_authorization = extracted.work_authorization.trim();
    }
    if (
      extracted.education &&
      (extracted.education.degree ||
        extracted.education.field ||
        extracted.education.institution ||
        extracted.education.graduation_year)
    ) {
      patch.education = {
        degree: extracted.education.degree ?? existing.education?.degree ?? null,
        field: extracted.education.field ?? existing.education?.field ?? null,
        institution:
          extracted.education.institution ??
          existing.education?.institution ??
          null,
        graduation_year:
          extracted.education.graduation_year ??
          existing.education?.graduation_year ??
          null,
      };
    }
    if (extracted.work_experience.length > 0) {
      patch.work_experience = extracted.work_experience.map((w) => ({
        company: w.company,
        title: w.title,
        start_date: w.start_date,
        end_date: w.is_current ? null : (w.end_date ?? null),
        is_current: w.is_current,
        responsibilities: w.responsibilities,
      }));
    }

    const merged: Profile = { ...existing, ...patch };
    const { isComplete } = calculateCompletion({
      full_name: merged.full_name,
      phone: merged.phone,
      location: merged.location,
      current_title: merged.current_title,
      experience_level: merged.experience_level,
      years_experience: merged.years_experience,
      skills: merged.skills ?? [],
      work_experience: merged.work_experience,
      education: merged.education,
    });

    const { data: updated, error: updateError } = await supabase
      .from("profiles")
      .update({ ...patch, is_complete: isComplete })
      .eq("id", user.id)
      .select("*")
      .single<Profile>();

    if (updateError || !updated) {
      console.error("[api/profile/extract] update", updateError);
      return NextResponse.json(
        { success: false, error: "Failed to save extracted profile." },
        { status: 500 },
      );
    }

    revalidatePath("/profile");
    revalidatePath("/dashboard");
    revalidatePath("/find-jobs");

    return NextResponse.json({
      success: true,
      data: { profile: updated },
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
    console.error("[api/profile/extract]", error);
    return NextResponse.json(
      { success: false, error: "Failed to extract profile from resume." },
      { status: 500 },
    );
  }
}
