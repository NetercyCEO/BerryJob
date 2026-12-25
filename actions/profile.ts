"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { calculateCompletion, normalizeProfileUrl } from "@/lib/profile-utils";
import { createClient } from "@/lib/supabase/server";
import type { Education, EducationTrack, WorkExperience } from "@/types";

export type WorkExperienceEntry = {
  company: string;
  title: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  responsibilities: string;
};

export type ProfileFormData = {
  fullName: string;
  phone: string;
  location: string;
  portfolioUrl: string;
  workAuth: string;
  currentTitle: string;
  experienceLevel: string;
  yearsExperience: string;
  educationTrack: EducationTrack | "";
  seekingInternship: boolean;
  skills: string[];
  industries: string[];
  workEntries: WorkExperienceEntry[];
  degree: string;
  fieldOfStudy: string;
  institution: string;
  graduationYear: string;
  jobTitlesSeeking: string[];
  remotePreference: string;
  salaryExpectation: string;
  preferredLocations: string[];
  coverLetterTone: string;
};

export async function saveProfile(
  data: ProfileFormData,
): Promise<{ success: boolean; error?: string }> {
  const user = await requireUser();

  try {
    const supabase = await createClient();

    const education: Education = {
      degree: data.degree.trim() || null,
      field: data.fieldOfStudy.trim() || null,
      institution: data.institution.trim() || null,
      graduation_year: data.graduationYear.trim() || null,
    };

    const parsedYears = parseInt(data.yearsExperience, 10);
    const yearsExperience =
      data.yearsExperience && !Number.isNaN(parsedYears) ? parsedYears : null;

    const workExperience: WorkExperience[] = data.workEntries
      .filter((e) => e.company.trim() || e.title.trim())
      .map((e) => ({
        company: e.company.trim(),
        title: e.title.trim(),
        start_date: e.start_date.trim(),
        end_date: e.is_current ? null : e.end_date.trim() || null,
        is_current: e.is_current,
        responsibilities: e.responsibilities.trim(),
      }));

    const { isComplete } = calculateCompletion({
      full_name: data.fullName.trim() || null,
      phone: data.phone.trim() || null,
      location: data.location.trim() || null,
      current_title: data.currentTitle.trim() || null,
      experience_level: data.experienceLevel || null,
      years_experience: yearsExperience,
      skills: data.skills,
      work_experience: workExperience,
      education,
    });

    const { data: updated, error } = await supabase
      .from("profiles")
      .update({
        full_name: data.fullName.trim() || null,
        phone: data.phone.trim() || null,
        location: data.location.trim() || null,
        portfolio_url: normalizeProfileUrl(data.portfolioUrl),
        work_authorization: data.workAuth || null,
        current_title: data.currentTitle.trim() || null,
        experience_level: data.experienceLevel || null,
        years_experience: yearsExperience,
        education_track: data.educationTrack || null,
        seeking_internship: data.seekingInternship,
        skills: data.skills,
        industries: data.industries,
        work_experience: workExperience,
        education,
        job_titles_seeking: data.jobTitlesSeeking,
        remote_preference: data.remotePreference || null,
        salary_expectation: data.salaryExpectation.trim() || null,
        preferred_locations: data.preferredLocations,
        cover_letter_tone: data.coverLetterTone || null,
        is_complete: isComplete,
      })
      .eq("id", user.id)
      .select("id")
      .maybeSingle<{ id: string }>();

    if (error) {
      console.error("[actions/profile] saveProfile", error);
      return { success: false, error: "Failed to save profile." };
    }

    if (!updated) {
      return {
        success: false,
        error: "Profile not found. Please sign out and sign in again.",
      };
    }

    revalidatePath("/profile");
    revalidatePath("/dashboard");
    revalidatePath("/find-jobs");
    return { success: true };
  } catch (error) {
    console.error("[actions/profile] saveProfile", error);
    return { success: false, error: "Failed to save profile." };
  }
}

export async function uploadResume(
  formData: FormData,
): Promise<{ success: boolean; data?: { path: string }; error?: string }> {
  const user = await requireUser();

  try {
    const file = formData.get("resume");
    if (!(file instanceof File)) {
      return { success: false, error: "No file provided." };
    }
    if (file.type !== "application/pdf") {
      return { success: false, error: "File must be a PDF." };
    }
    if (file.size > 2 * 1024 * 1024) {
      return { success: false, error: "File must be under 2MB." };
    }

    const supabase = await createClient();
    const path = `${user.id}/resume.pdf`;
    const buffer = new Uint8Array(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(path, buffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      console.error("[actions/profile] uploadResume storage", uploadError);
      return { success: false, error: "Failed to upload resume PDF." };
    }

    const { error: dbError } = await supabase
      .from("profiles")
      .update({ resume_pdf_url: path })
      .eq("id", user.id);

    if (dbError) {
      console.error("[actions/profile] uploadResume db", dbError);
      return { success: false, error: "Failed to save resume path." };
    }

    revalidatePath("/profile");
    return { success: true, data: { path } };
  } catch (error) {
    console.error("[actions/profile] uploadResume", error);
    return { success: false, error: "Failed to upload resume." };
  }
}
