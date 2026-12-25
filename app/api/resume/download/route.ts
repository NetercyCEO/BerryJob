import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const supabase = await createClient();
    const type = request.nextUrl.searchParams.get("type") ?? "base";
    const jobId = request.nextUrl.searchParams.get("jobId");

    let storagePath: string | null = null;
    let fileName = "resume.pdf";

    if (type === "tailored" && jobId) {
      const { data: job } = await supabase
        .from("jobs")
        .select("tailored_resume_url")
        .eq("id", jobId)
        .eq("user_id", user.id)
        .maybeSingle<{ tailored_resume_url: string | null }>();

      storagePath = job?.tailored_resume_url ?? null;
      fileName = "tailored-resume.pdf";
    } else {
      const { data: profile } = await supabase
        .from("profiles")
        .select("resume_pdf_url")
        .eq("id", user.id)
        .maybeSingle<{ resume_pdf_url: string | null }>();

      storagePath = profile?.resume_pdf_url ?? null;
    }

    if (!storagePath) {
      return NextResponse.json(
        { success: false, error: "No resume on file" },
        { status: 404 },
      );
    }

    const { data: blob, error } = await supabase.storage
      .from("resumes")
      .download(storagePath);

    if (error || !blob) {
      console.error("[api/resume/download]", error);
      return NextResponse.json(
        { success: false, error: "Failed to download resume" },
        { status: 500 },
      );
    }

    const buffer = await blob.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error("[api/resume/download]", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
