export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";

import {
  ApplyOptionsCard,
  JobSummarySidebar,
} from "@/components/job-details/ApplyOptionsCard";
import { CompanyResearch } from "@/components/job-details/CompanyResearch";
import { JobActions } from "@/components/job-details/JobActions";
import { JobDescription } from "@/components/job-details/JobDescription";
import { JobInfo } from "@/components/job-details/JobInfo";
import { MatchScore } from "@/components/job-details/MatchScore";
import { TailorResumeCard } from "@/components/job-details/TailorResumeCard";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Job } from "@/types";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function JobDetailsPage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const supabase = await createClient();

  const { data: job, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle<Job>();

  if (error || !job) {
    notFound();
  }

  const company = job.company ?? "this company";
  const applyUrl = job.external_apply_url ?? job.source_url;
  let currentStatus = job.application_status;

  if (currentStatus === "new") {
    const { error: promoteError } = await supabase
      .from("jobs")
      .update({ application_status: "saved" })
      .eq("id", job.id)
      .eq("user_id", user.id)
      .eq("application_status", "new");
    if (!promoteError) {
      currentStatus = "saved";
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-6 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-24">
      <JobActions jobId={job.id} applyUrl={applyUrl} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <JobInfo
            job={job}
            initialStatus={currentStatus}
            applyUrl={applyUrl}
          />

          <JobDescription
            jobId={job.id}
            summary={job.about_company}
            aboutRole={job.about_role}
            responsibilities={job.responsibilities}
            requirements={job.requirements}
            niceToHave={job.nice_to_have}
            benefits={job.benefits}
            sourceUrl={applyUrl}
          />

          <MatchScore
            matchReason={job.match_reason}
            matchedSkills={job.matched_skills}
            missingSkills={job.missing_skills}
            acceptsMbo={job.accepts_mbo}
            mboNotes={job.mbo_notes}
            isInternship={job.is_internship}
          />

          <CompanyResearch
            company={company}
            jobId={job.id}
            research={job.company_research}
          />

          <TailorResumeCard
            jobId={job.id}
            company={company}
            isTailored={job.is_tailored}
            tailoredMatchScore={job.tailored_match_score}
            initialCoverLetter={job.cover_letter}
          />

          <ApplyOptionsCard
            jobId={job.id}
            initialStatus={currentStatus}
            title={job.title ?? ""}
            company={company}
            location={job.location}
            applyUrl={applyUrl}
          />
        </div>

        <aside className="hidden lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-4">
          <JobSummarySidebar
            jobId={job.id}
            initialStatus={currentStatus}
            matchScore={job.match_score ?? 0}
            isTailored={job.is_tailored}
            tailoredMatchScore={job.tailored_match_score}
            title={job.title ?? ""}
            company={company}
            applyUrl={applyUrl}
          />
        </aside>
      </div>
    </main>
  );
}
