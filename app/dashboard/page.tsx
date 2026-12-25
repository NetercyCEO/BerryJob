export const dynamic = "force-dynamic";

import {
  CompanyResearchChart,
  JobsOverTimeChart,
  MatchDistributionChart,
} from "@/components/dashboard/AnalyticsCharts";
import {
  RecentActivity,
  type ActivityItem,
} from "@/components/dashboard/RecentActivity";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { Navbar } from "@/components/layout/Navbar";
import { ProfileAttentionBanner } from "@/components/profile/ProfileAttentionBanner";
import { requireUser } from "@/lib/auth";
import { calculateCompletion } from "@/lib/profile-utils";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { Profile } from "@/types";

type JobRow = {
  id: string;
  company: string | null;
  match_score: number | null;
  company_research: unknown;
  application_status: string;
  applied_at: string | null;
  found_at: string;
};

type AgentRunRow = {
  id: string;
  job_title_searched: string | null;
  jobs_found: number;
  completed_at: string | null;
};

const DAYS_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MATCH_BUCKETS = [
  "50-60%",
  "60-70%",
  "70-80%",
  "80-90%",
  "90-100%",
] as const;

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createClient();

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  weekAgo.setHours(0, 0, 0, 0);

  const [{ data: profile }, { data: jobRows }, { data: agentRuns }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle<Profile>(),
      supabase
        .from("jobs")
        .select(
          "id, company, match_score, company_research, application_status, applied_at, found_at",
        )
        .eq("user_id", user.id)
        .returns<JobRow[]>(),
      supabase
        .from("agent_runs")
        .select("id, job_title_searched, jobs_found, completed_at")
        .eq("user_id", user.id)
        .eq("status", "completed")
        .order("completed_at", { ascending: false })
        .limit(10)
        .returns<AgentRunRow[]>(),
    ]);

  const jobs = jobRows ?? [];
  const totalJobs = jobs.length;
  const avgMatchRate =
    totalJobs > 0
      ? Math.round(
          jobs.reduce((sum, j) => sum + (j.match_score ?? 0), 0) / totalJobs,
        )
      : 0;
  const companiesResearched = jobs.filter(
    (j) => j.company_research !== null,
  ).length;
  const jobsThisWeek = jobs.filter((j) => new Date(j.found_at) >= weekAgo).length;

  type SortableActivity = ActivityItem & { sortKey: number };

  const runItems: SortableActivity[] = (agentRuns ?? [])
    .filter((r) => r.completed_at)
    .map((r) => ({
      id: `run-${r.id}`,
      text: `Found ${r.jobs_found} jobs for ${r.job_title_searched ?? "your search"}`,
      time: formatDate(r.completed_at!),
      type: "job_found" as const,
      sortKey: new Date(r.completed_at!).getTime(),
    }));

  const researchItems: SortableActivity[] = jobs
    .filter((j) => j.company_research !== null)
    .map((j) => ({
      id: `research-${j.id}`,
      text: `Researched ${j.company ?? "a company"}`,
      time: formatDate(j.found_at),
      type: "researched" as const,
      sortKey: new Date(j.found_at).getTime(),
    }));

  const appliedItems: SortableActivity[] = jobs
    .filter((j) => j.applied_at)
    .map((j) => ({
      id: `applied-${j.id}`,
      text: `Applied to ${j.company ?? "a company"}`,
      time: formatDate(j.applied_at!),
      type: "applied" as const,
      sortKey: new Date(j.applied_at!).getTime(),
    }));

  const activityItems: ActivityItem[] = [
    ...runItems,
    ...researchItems,
    ...appliedItems,
  ]
    .sort((a, b) => b.sortKey - a.sortKey)
    .slice(0, 10)
    .map(({ id, text, time, type }) => ({ id, text, time, type }));

  const jobsByDay: Record<string, number> = {};
  const researchByDay: Record<string, number> = {};
  const matchCounts: Record<string, number> = {};

  for (const j of jobs) {
    const d = new Date(j.found_at);
    if (d >= weekAgo) {
      const label = DAY_LABELS[d.getDay()];
      jobsByDay[label] = (jobsByDay[label] ?? 0) + 1;
      if (j.company_research !== null) {
        researchByDay[label] = (researchByDay[label] ?? 0) + 1;
      }
    }

    const score = j.match_score ?? 0;
    if (score >= 50) {
      const bucket =
        score >= 90
          ? "90-100%"
          : score >= 80
            ? "80-90%"
            : score >= 70
              ? "70-80%"
              : score >= 60
                ? "60-70%"
                : "50-60%";
      matchCounts[bucket] = (matchCounts[bucket] ?? 0) + 1;
    }
  }

  const jobsOverTimeData = DAYS_ORDER.map((d) => ({
    day: d,
    count: jobsByDay[d] ?? 0,
  }));
  const researchActivityData = DAYS_ORDER.map((d) => ({
    day: d,
    count: researchByDay[d] ?? 0,
  }));
  const matchDistributionData = MATCH_BUCKETS.map((r) => ({
    range: r,
    count: matchCounts[r] ?? 0,
  }));

  const { completionPercent, missingFields } = calculateCompletion({
    full_name: profile?.full_name ?? null,
    phone: profile?.phone ?? null,
    location: profile?.location ?? null,
    current_title: profile?.current_title ?? null,
    experience_level: profile?.experience_level ?? null,
    years_experience: profile?.years_experience ?? null,
    skills: profile?.skills ?? [],
    work_experience: profile?.work_experience ?? null,
    education: profile?.education ?? null,
  });

  return (
    <>
      <Navbar isAuthenticated />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1440px] flex-col gap-5 px-4 pb-24 pt-8 sm:px-6 md:pb-8 lg:px-8">
        {completionPercent < 100 && (
          <ProfileAttentionBanner
            completionPercent={completionPercent}
            missingFields={missingFields}
          />
        )}

        <StatsBar
          totalJobs={totalJobs}
          avgMatchRate={avgMatchRate}
          companiesResearched={companiesResearched}
          jobsThisWeek={jobsThisWeek}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <RecentActivity items={activityItems} />
          <CompanyResearchChart data={researchActivityData} />
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <JobsOverTimeChart data={jobsOverTimeData} />
          <MatchDistributionChart data={matchDistributionData} />
        </div>
      </main>
    </>
  );
}
