export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";

import { ApplyOptionsCard } from "@/components/job-details/ApplyOptionsCard";
import { CompanyResearch } from "@/components/job-details/CompanyResearch";
import { JobActions } from "@/components/job-details/JobActions";
import { JobDescription } from "@/components/job-details/JobDescription";
import { JobInfo } from "@/components/job-details/JobInfo";
import { MatchScore } from "@/components/job-details/MatchScore";
import { TailorResumeCard } from "@/components/job-details/TailorResumeCard";
import { Navbar } from "@/components/layout/Navbar";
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
    <>
      <Navbar isAuthenticated />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[820px] flex-col gap-6 px-4 pb-24 pt-8 sm:px-6 md:pb-8 lg:px-0">
        <JobActions
          jobId={job.id}
          initialStatus={currentStatus}
          showBackLink
          showStatusSelector
        />

        <JobInfo job={job} />

        <MatchScore
          matchReason={job.match_reason}
          matchedSkills={job.matched_skills}
          missingSkills={job.missing_skills}
          acceptsMbo={job.accepts_mbo}
          mboNotes={job.mbo_notes}
          isInternship={job.is_internship}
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
      </main>
    </>
  );
}
