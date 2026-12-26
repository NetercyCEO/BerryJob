export const dynamic = "force-dynamic";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DashboardInsights } from "@/components/dashboard/AnalyticsCharts";
import {
  RecentActivity,
  type ActivityItem,
} from "@/components/dashboard/RecentActivity";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { HapticBox } from "@/components/layout/IOSHapticOverlay";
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

function getGreeting(fullName: string | null | undefined): string {
  let hour = 12;
  try {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: "Europe/Amsterdam",
    }).format(new Date());
    const parsed = Number.parseInt(formatted, 10);
    if (!Number.isNaN(parsed)) {
      hour = parsed;
    }
  } catch {
    hour = new Date().getHours();
  }

  const timeGreeting =
    hour >= 5 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 18
        ? "Good afternoon"
        : "Good evening";

  const firstName = fullName?.trim().split(/\s+/)[0];
  return firstName ? `${timeGreeting}, ${firstName}` : timeGreeting;
}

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

  let newCount = 0;
  let savedCount = 0;
  let appliedCount = 0;
  let interviewCount = 0;
  let offerCount = 0;

  let scoredSum = 0;
  let scoredCount = 0;

  const jobsByDay: Record<string, number> = {};
  const matchCounts: Record<string, number> = {};

  for (const j of jobs) {
    switch (j.application_status) {
      case "new":
        newCount += 1;
        break;
      case "saved":
        savedCount += 1;
        break;
      case "applied":
        appliedCount += 1;
        break;
      case "interview":
        interviewCount += 1;
        break;
      case "offer":
        offerCount += 1;
        break;
    }

    if (typeof j.match_score === "number" && j.match_score > 0) {
      scoredSum += j.match_score;
      scoredCount += 1;
    }

    const d = new Date(j.found_at);
    if (d >= weekAgo) {
      const label = DAY_LABELS[d.getDay()];
      jobsByDay[label] = (jobsByDay[label] ?? 0) + 1;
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

  const avgMatchRate =
    scoredCount > 0 ? Math.round(scoredSum / scoredCount) : 0;

  type SortableActivity = ActivityItem & { sortKey: number };

  const runItems: SortableActivity[] = (agentRuns ?? [])
    .filter((r) => r.completed_at)
    .map((r) => ({
      id: `run-${r.id}`,
      text: `Found ${r.jobs_found} roles for ${r.job_title_searched ?? "your search"}`,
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
    .slice(0, 5)
    .map(({ id, text, time, type }) => ({ id, text, time, type }));

  const jobsOverTimeData = DAYS_ORDER.map((d) => ({
    day: d,
    count: jobsByDay[d] ?? 0,
  }));
  const matchDistributionData = MATCH_BUCKETS.map((r) => ({
    range: r,
    count: matchCounts[r] ?? 0,
  }));

  const { completionPercent } = calculateCompletion({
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

  const greeting = getGreeting(profile?.full_name);
  const subtitle =
    newCount > 0
      ? `${newCount} new ${newCount === 1 ? "match" : "matches"} waiting`
      : "Your Dutch job search at a glance";

  const nextAction =
    completionPercent < 100
      ? {
          title: `Finish your profile (${completionPercent}%)`,
          description:
            "Complete your profile so every Dutch role is scored accurately.",
          ctaLabel: "Complete profile",
          href: "/profile",
          showProgress: true,
        }
      : newCount > 0
        ? {
            title: `Review ${newCount} new ${newCount === 1 ? "match" : "matches"}`,
            description:
              "Fresh roles matched to your background are ready to explore.",
            ctaLabel: "Review matches",
            href: "/find-jobs",
            showProgress: false,
          }
        : {
            title: "Ready for fresh Dutch roles?",
            description:
              "Search across the Netherlands to discover new openings and internships.",
            ctaLabel: "Find jobs",
            href: "/find-jobs",
            showProgress: false,
          };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col gap-5 px-4 pb-36 pt-6 sm:gap-6 sm:px-6 sm:pt-9 md:pb-24 lg:px-8">
      <header className="space-y-1">
        <h1 className="page-title">{greeting}</h1>
        <p className="text-sm text-text-secondary">{subtitle}</p>
      </header>

      <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:rounded-[22px] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5">
            <h2 className="text-base font-semibold leading-6 text-text-primary sm:text-lg">
              {nextAction.title}
            </h2>
            <p className="text-sm text-text-secondary">
              {nextAction.description}
            </p>
            {nextAction.showProgress && (
              <div className="pt-1.5">
                <div
                  role="progressbar"
                  aria-valuenow={completionPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Profile completion"
                  className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-surface-tertiary"
                >
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <HapticBox
            className="relative inline-flex self-start sm:self-center"
            overlayClassName="rounded-full"
          >
            <Link
              href={nextAction.href}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90"
            >
              <span>{nextAction.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </HapticBox>
        </div>
      </section>

      <StatsBar
        savedCount={savedCount}
        appliedCount={appliedCount}
        interviewCount={interviewCount}
        offerCount={offerCount}
        avgMatchRate={avgMatchRate}
      />

      <RecentActivity items={activityItems} />

      <DashboardInsights
        jobsOverTimeData={jobsOverTimeData}
        matchDistributionData={matchDistributionData}
      />
    </main>
  );
}
