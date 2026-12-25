import React from "react";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";

import { getCurrentUser } from "@/lib/auth";
import { generateBaseResumeContent, isGeminiConfigured } from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";
import { ResumePDF, type GeneratedResumeContent } from "./ResumePDF";

function createResumeDocument(
  profile: Profile,
  generated: GeneratedResumeContent,
): React.ReactElement<DocumentProps> {
  return (
    <ResumePDF profile={profile} generated={generated} />
  ) as unknown as React.ReactElement<DocumentProps>;
}

function buildDeterministicContent(profile: Profile): GeneratedResumeContent {
  const roleLabel = profile.current_title ?? "Motivated candidate";
  const trackPart = profile.education_track
    ? ` (${profile.education_track} track)`
    : "";
  const expPart =
    profile.years_experience != null && profile.years_experience > 0
      ? ` with ${profile.years_experience} year${profile.years_experience === 1 ? "" : "s"} of experience`
      : "";
  const skillsPart =
    profile.skills.length > 0
      ? ` Skilled in ${profile.skills.slice(0, 8).join(", ")}.`
      : "";
  const goalPart = profile.seeking_internship
    ? " Currently seeking an internship (stage) opportunity in the Netherlands."
    : "";

  const work_experience = (profile.work_experience ?? []).map((entry) => ({
    company: entry.company,
    title: entry.title,
    start_date: entry.start_date,
    end_date: entry.end_date,
    is_current: entry.is_current,
    bullets: entry.responsibilities
      .split(/\r?\n|•/)
      .map((line) => line.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean),
  }));

  return {
    summary: `${roleLabel}${trackPart}${expPart}.${skillsPart}${goalPart}`,
    work_experience,
  };
}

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
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle<Profile>();

    if (profileError || !profile) {
      return NextResponse.json(
        { success: false, error: "Profile not found" },
        { status: 404 },
      );
    }

    const hasMeaningfulProfile = Boolean(
      profile.full_name?.trim() ||
        profile.current_title?.trim() ||
        (profile.skills && profile.skills.length > 0) ||
        (profile.work_experience && profile.work_experience.length > 0),
    );

    if (!hasMeaningfulProfile) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Fill in or auto-fill your profile first so your uploaded resume PDF isn't overwritten by a blank document.",
        },
        { status: 400 },
      );
    }

    let content: GeneratedResumeContent;
    if (isGeminiConfigured()) {
      try {
        const aiContent = await generateBaseResumeContent(profile, {
          supabase,
          userId: user.id,
          feature: "resume_generate",
        });
        content = {
          summary: aiContent.summary,
          work_experience: aiContent.work_experience.map((w) => ({
            company: w.company,
            title: w.title,
            start_date: w.start_date,
            end_date: w.is_current ? null : (w.end_date ?? null),
            is_current: w.is_current,
            bullets: w.bullets,
          })),
        };
      } catch (aiErr) {
        console.warn("[api/resume/generate] Gemini fallback:", aiErr);
        content = buildDeterministicContent(profile);
      }
    } else {
      content = buildDeterministicContent(profile);
    }

    const buffer = await renderToBuffer(createResumeDocument(profile, content));

    const path = `${user.id}/resume.pdf`;
    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(path, new Uint8Array(buffer), {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("[api/resume/generate] storage upload", uploadError);
      return NextResponse.json(
        { success: false, error: "Failed to upload resume PDF." },
        { status: 500 },
      );
    }

    const { error: dbError } = await supabase
      .from("profiles")
      .update({ resume_pdf_url: path })
      .eq("id", user.id);

    if (dbError) {
      console.error("[api/resume/generate] db update", dbError);
      return NextResponse.json(
        { success: false, error: "Failed to save resume path." },
        { status: 500 },
      );
    }

    revalidatePath("/profile");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[api/resume/generate]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
