export const dynamic = "force-dynamic";

import { FindJobsClient } from "@/components/find-jobs/FindJobsClient";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { JOBS_PAGE_SIZE } from "@/lib/utils";
import type { Job, Profile } from "@/types";

type ProfileSearchRow = Pick<
  Profile,
  | "current_title"
  | "job_titles_seeking"
  | "seeking_internship"
  | "education_track"
  | "preferred_locations"
>;

export default async function FindJobsPage() {
  const user = await requireUser();
  const supabase = await createClient();

  const [{ data: jobs, count }, { data: profile }] = await Promise.all([
    supabase
      .from("jobs")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .order("match_score", { ascending: false, nullsFirst: false })
      .order("found_at", { ascending: false })
      .order("id", { ascending: false })
      .range(0, JOBS_PAGE_SIZE - 1),
    supabase
      .from("profiles")
      .select(
        "current_title, job_titles_seeking, seeking_internship, education_track, preferred_locations",
      )
      .eq("id", user.id)
      .maybeSingle<ProfileSearchRow>(),
  ]);

  const suggestedTitles = Array.from(
    new Set(
      [
        ...(profile?.job_titles_seeking ?? []),
        ...(profile?.current_title ? [profile.current_title] : []),
      ].filter(Boolean),
    ),
  );

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-5 px-4 pb-36 pt-5 sm:px-6 sm:pt-8 md:pb-24">
        <FindJobsClient
          initialJobs={(jobs as Job[] | null) ?? []}
          initialTotalCount={count ?? 0}
          defaultJobTitle={suggestedTitles[0] ?? ""}
          defaultLocation={profile?.preferred_locations?.[0] ?? ""}
          defaultInternshipOnly={Boolean(profile?.seeking_internship)}
          defaultMboOnly={profile?.education_track === "MBO"}
          suggestedTitles={suggestedTitles}
        />
    </main>
  );
}
