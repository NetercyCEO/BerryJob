"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ApplicationStatus } from "@/types";

const ALLOWED_STATUSES: ApplicationStatus[] = [
  "new",
  "saved",
  "applied",
  "interview",
  "offer",
  "rejected",
];

export async function updateApplicationStatus(
  jobId: string,
  status: ApplicationStatus,
): Promise<{ success: boolean; error?: string }> {
  const user = await requireUser();

  try {
    if (!ALLOWED_STATUSES.includes(status)) {
      return { success: false, error: "Invalid application status." };
    }

    const supabase = await createClient();
    const patch: {
      application_status: ApplicationStatus;
      applied_at?: string;
    } = { application_status: status };

    if (status === "applied") {
      patch.applied_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("jobs")
      .update(patch)
      .eq("id", jobId)
      .eq("user_id", user.id);

    if (error) {
      console.error("[actions/jobs] updateApplicationStatus", error);
      return { success: false, error: "Failed to update application status." };
    }

    revalidatePath("/tracker");
    revalidatePath("/find-jobs");
    revalidatePath(`/find-jobs/${jobId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("[actions/jobs] updateApplicationStatus", error);
    return { success: false, error: "Failed to update application status." };
  }
}

export async function updateJobNotes(
  jobId: string,
  notes: string,
): Promise<{ success: boolean; error?: string }> {
  const user = await requireUser();

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("jobs")
      .update({ notes: notes.trim() || null })
      .eq("id", jobId)
      .eq("user_id", user.id);

    if (error) {
      console.error("[actions/jobs] updateJobNotes", error);
      return { success: false, error: "Failed to save notes." };
    }

    revalidatePath("/tracker");
    revalidatePath(`/find-jobs/${jobId}`);
    return { success: true };
  } catch (error) {
    console.error("[actions/jobs] updateJobNotes", error);
    return { success: false, error: "Failed to save notes." };
  }
}

export async function saveCoverLetter(
  jobId: string,
  coverLetter: string,
): Promise<{ success: boolean; error?: string }> {
  const user = await requireUser();

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("jobs")
      .update({ cover_letter: coverLetter.trim() || null })
      .eq("id", jobId)
      .eq("user_id", user.id);

    if (error) {
      console.error("[actions/jobs] saveCoverLetter", error);
      return { success: false, error: "Failed to save cover letter." };
    }

    revalidatePath(`/find-jobs/${jobId}`);
    return { success: true };
  } catch (error) {
    console.error("[actions/jobs] saveCoverLetter", error);
    return { success: false, error: "Failed to save cover letter." };
  }
}

export async function deleteJob(
  jobId: string,
): Promise<{ success: boolean; error?: string }> {
  const user = await requireUser();

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", jobId)
      .eq("user_id", user.id);

    if (error) {
      console.error("[actions/jobs] deleteJob", error);
      return { success: false, error: "Failed to remove job." };
    }

    revalidatePath("/find-jobs");
    revalidatePath("/tracker");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("[actions/jobs] deleteJob", error);
    return { success: false, error: "Failed to remove job." };
  }
}
