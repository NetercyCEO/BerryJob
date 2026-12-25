import React from "react";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { z } from "zod";

import {
  ResumePDF,
  type GeneratedResumeContent,
} from "@/app/api/resume/generate/ResumePDF";
import { getCurrentUser } from "@/lib/auth";
import {
  generateTailoredApplication,
  isGeminiConfigured,
} from "@/lib/gemini";
import { createClient } from "@/lib/supabase/server";
import type { Job, Profile } from "@/types";

const requestSchema = z.object({
  jobId: z.string().uuid(),
});

function buildTailoredResume(
  profile: Profile,
  job: Job,
): {
  tailoredProfile: Profile;
  content: GeneratedResumeContent;
  starterCoverLetter: string;
  tailoredScore: number;
} {
  const matchedLower = new Set(job.matched_skills.map((s) => s.toLowerCase()));
  const prioritizedSkills = [
    ...job.matched_skills,
    ...profile.skills.filter((s) => !matchedLower.has(s.toLowerCase())),
  ];

  const roleTitle = job.title ?? "this role";
  const company = job.company ?? "your team";
  const trackClause = profile.education_track
    ? ` (${profile.education_track} track)`
    : "";
  const internshipClause = job.is_internship
    ? " Eager to contribute and learn as an intern (stage) in the Netherlands."
    : "";
  const skillHighlight =
    job.matched_skills.length > 0
      ? ` Brings hands-on alignment in ${job.matched_skills.slice(0, 6).join(", ")}.`
      : profile.skills.length > 0
        ? ` Skilled in ${profile.skills.slice(0, 6).join(", ")}.`
        : "";

  const summary = `Motivated ${profile.current_title ?? "candidate"}${trackClause} targeting ${roleTitle} at ${company}.${skillHighlight}${internshipClause}`;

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

  const starterCoverLetter = [
    `Dear Hiring Team at ${company},`,
    "",
    `I am writing to express my strong interest in the ${roleTitle} position${job.location ? ` in ${job.location}` : ""}. With my background as ${profile.current_title ?? "a dedicated candidate"}${trackClause}, I am excited about the opportunity to contribute to your team.`,
    job.matched_skills.length > 0
      ? `\nIn particular, my experience with ${job.matched_skills.slice(0, 5).join(", ")} aligns directly with the requirements of this role. I enjoy solving practical problems, collaborating clearly, and continuing to grow my technical and professional skills.`
      : `\nI bring a practical, adaptable mindset, strong communication skills, and a commitment to delivering reliable work.`,
    "",
    `Thank you for considering my application. I would welcome the opportunity to discuss how I can contribute to ${company}.`,
    "",
    `Kind regards,`,
    profile.full_name ?? "Your Name",
  ].join("\n");

  const baseScore = job.match_score ?? 65;
  const tailoredScore = Math.min(95, Math.max(baseScore, baseScore + 8));

  return {
    tailoredProfile: { ...profile, skills: prioritizedSkills },
    content: { summary, work_experience },
    starterCoverLetter,
    tailoredScore,
  };
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    let parsed;
    try {
      parsed = requestSchema.safeParse(await req.json());
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid request body." },
        { status: 400 },
      );
    }

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Valid jobId is required." },
        { status: 400 },
      );
    }

    const { jobId } = parsed.data;
    const supabase = await createClient();

    const [{ data: job }, { data: profile }] = await Promise.all([
      supabase
        .from("jobs")
        .select("*")
        .eq("id", jobId)
        .eq("user_id", user.id)
        .maybeSingle<Job>(),
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle<Profile>(),
    ]);

    if (!job) {
      return NextResponse.json(
        { success: false, error: "Job not found." },
        { status: 404 },
      );
    }

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Complete your profile first." },
        { status: 404 },
      );
    }

    const fallback = buildTailoredResume(profile, job);
    const tailoredProfile = fallback.tailoredProfile;
    let content = fallback.content;
    let tailoredScore = fallback.tailoredScore;
    let savedCoverLetter = job.cover_letter ?? fallback.starterCoverLetter;

    if (isGeminiConfigured()) {
      try {
        const aiTailored = await generateTailoredApplication(profile, job, {
          supabase,
          userId: user.id,
          feature: "resume_tailor",
        });
        content = {
          summary: aiTailored.summary,
          work_experience: aiTailored.work_experience.map((w) => ({
            company: w.company,
            title: w.title,
            start_date: w.start_date,
            end_date: w.is_current ? null : (w.end_date ?? null),
            is_current: w.is_current,
            bullets: w.bullets,
          })),
        };
        savedCoverLetter = aiTailored.cover_letter;
        tailoredScore = Math.max(
          0,
          Math.min(100, Math.round(aiTailored.tailored_match_score)),
        );
      } catch (aiErr) {
        console.warn("[api/resume/tailor] Gemini fallback:", aiErr);
      }
    }

    const doc = React.createElement(ResumePDF, {
      profile: tailoredProfile,
      generated: content,
    }) as unknown as React.ReactElement<DocumentProps>;

    const buffer = await renderToBuffer(doc);
    const storagePath = `${user.id}/${jobId}-tailored.pdf`;

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(storagePath, new Uint8Array(buffer), {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("[api/resume/tailor] upload", uploadError);
      return NextResponse.json(
        { success: false, error: "Failed to upload tailored PDF." },
        { status: 500 },
      );
    }

    const jobUpdate: Record<string, unknown> = {
      tailored_resume_url: storagePath,
      is_tailored: true,
      tailored_match_score: tailoredScore,
      cover_letter: savedCoverLetter,
    };
    if (job.application_status === "new") {
      jobUpdate.application_status = "saved";
    }

    const { error: updateError } = await supabase
      .from("jobs")
      .update(jobUpdate)
      .eq("id", jobId)
      .eq("user_id", user.id);

    if (updateError) {
      console.error("[api/resume/tailor] update", updateError);
      return NextResponse.json(
        { success: false, error: "Failed to save tailored resume metadata." },
        { status: 500 },
      );
    }

    revalidatePath(`/find-jobs/${jobId}`);
    revalidatePath("/find-jobs");
    return NextResponse.json({
      success: true,
      data: {
        tailoredScore,
        coverLetter: savedCoverLetter,
        path: storagePath,
      },
    });
  } catch (error) {
    console.error("[api/resume/tailor]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
