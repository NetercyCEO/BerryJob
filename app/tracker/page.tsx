export const dynamic = "force-dynamic";

import { Navbar } from "@/components/layout/Navbar";
import { TrackerBoard } from "@/components/tracker/TrackerBoard";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Job } from "@/types";

export default async function TrackerPage() {
  const user = await requireUser();
  const supabase = await createClient();

  await supabase
    .from("jobs")
    .update({ application_status: "saved" })
    .eq("user_id", user.id)
    .eq("application_status", "new")
    .or("is_tailored.eq.true,company_research.not.is.null");

  const { data: jobs } = await supabase
    .from("jobs")
    .select("*")
    .eq("user_id", user.id)
    .order("found_at", { ascending: false });

  return (
    <>
      <Navbar isAuthenticated />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] flex-col gap-6 px-4 pb-24 pt-8 sm:px-6 md:pb-8 lg:px-8">
        <TrackerBoard initialJobs={(jobs as Job[] | null) ?? []} />
      </main>
    </>
  );
}
