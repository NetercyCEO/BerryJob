export const dynamic = "force-dynamic";

import {
  TrackerBoard,
  type TrackerColumnKey,
} from "@/components/tracker/TrackerBoard";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Job } from "@/types";

const VALID_TABS: readonly TrackerColumnKey[] = [
  "saved",
  "applied",
  "interview",
  "offer",
  "rejected",
];

function resolveInitialTab(rawTab: string | string[] | undefined): TrackerColumnKey {
  const candidate = Array.isArray(rawTab) ? rawTab[0] : rawTab;
  if (candidate && (VALID_TABS as readonly string[]).includes(candidate)) {
    return candidate as TrackerColumnKey;
  }
  return "saved";
}

type Props = {
  searchParams: Promise<{ tab?: string | string[] }>;
};

export default async function TrackerPage({ searchParams }: Props) {
  const user = await requireUser();
  const [resolvedParams, supabase] = await Promise.all([
    searchParams,
    createClient(),
  ]);

  const initialTab = resolveInitialTab(resolvedParams.tab);

  const { data } = await supabase
    .from("jobs")
    .select("*")
    .eq("user_id", user.id)
    .order("found_at", { ascending: false });

  const jobs = (data as Job[] | null) ?? [];
  const idsToPromote = jobs
    .filter(
      (j) =>
        j.application_status === "new" &&
        (j.is_tailored || j.company_research !== null),
    )
    .map((j) => j.id);

  let initialJobs = jobs;
  if (idsToPromote.length > 0) {
    const promotedSet = new Set(idsToPromote);
    await supabase
      .from("jobs")
      .update({ application_status: "saved" })
      .eq("user_id", user.id)
      .eq("application_status", "new")
      .in("id", idsToPromote);

    initialJobs = jobs.map((j) =>
      promotedSet.has(j.id) ? { ...j, application_status: "saved" } : j,
    );
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] flex-col gap-6 px-4 pb-36 pt-6 sm:px-6 sm:pt-9 md:pb-24 lg:px-8">
      <TrackerBoard
        key={initialTab}
        initialJobs={initialJobs}
        initialTab={initialTab}
      />
    </main>
  );
}
