"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DayCount = { day: string; count: number };
type MatchBucket = { range: string; count: number };

const AXIS_STYLE = { fill: "var(--color-chart-axis)", fontSize: 12 };

const TOOLTIP_CONTENT_STYLE = {
  borderRadius: 12,
  border: "1px solid var(--color-border)",
  backgroundColor: "var(--color-surface)",
  color: "var(--color-text-primary)",
  fontSize: 12,
  boxShadow: "var(--shadow-card)",
};

const TOOLTIP_LABEL_STYLE = {
  color: "var(--color-text-secondary)",
  fontWeight: 500,
  marginBottom: 2,
};

const TOOLTIP_ITEM_STYLE = {
  color: "var(--color-text-primary)",
  fontWeight: 600,
};

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border bg-surface-secondary px-4 text-center text-xs text-text-muted">
      {message}
    </div>
  );
}

export function CompanyResearchChart({ data }: { data: DayCount[] }) {
  const hasData = data.some((d) => d.count > 0);

  return (
    <div className="rounded-xl border border-border-light bg-surface-secondary p-4 sm:p-5">
      <h3 className="text-sm font-semibold leading-5 text-text-primary">
        Company Research Activity
      </h3>
      <div className="mt-4 h-44 sm:h-52">
        {!hasData ? (
          <ChartEmptyState message="No company research dossiers generated in the last 7 days yet." />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 4, right: 6, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--color-border)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={AXIS_STYLE}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={AXIS_STYLE}
              />
              <Tooltip
                cursor={{ fill: "var(--color-surface-tertiary)" }}
                contentStyle={TOOLTIP_CONTENT_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
                itemStyle={TOOLTIP_ITEM_STYLE}
              />
              <Bar
                dataKey="count"
                name="Researched"
                fill="var(--color-info)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function JobsOverTimeChart({ data }: { data: DayCount[] }) {
  const hasData = data.some((d) => d.count > 0);

  return (
    <div className="rounded-xl border border-border-light bg-surface-secondary p-4 sm:p-5">
      <h3 className="text-sm font-semibold leading-5 text-text-primary">
        Jobs Found Over Time
      </h3>
      <p className="mt-0.5 text-xs text-text-muted">Last 7 days</p>
      <div className="mt-4 h-44 sm:h-52">
        {!hasData ? (
          <ChartEmptyState message="No jobs found in the last 7 days yet." />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 4, right: 6, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="jobsAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-accent)"
                    stopOpacity={0.24}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-accent)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="var(--color-border)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={AXIS_STYLE}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={AXIS_STYLE}
              />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
                itemStyle={TOOLTIP_ITEM_STYLE}
              />
              <Area
                type="monotone"
                dataKey="count"
                name="Roles"
                stroke="var(--color-accent)"
                strokeWidth={2.25}
                fill="url(#jobsAreaFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function MatchDistributionChart({ data }: { data: MatchBucket[] }) {
  const hasData = data.some((d) => d.count > 0);

  return (
    <div className="rounded-xl border border-border-light bg-surface-secondary p-4 sm:p-5">
      <h3 className="text-sm font-semibold leading-5 text-text-primary">
        Match Score Distribution
      </h3>
      <p className="mt-0.5 text-xs text-text-muted">All scored roles</p>
      <div className="mt-4 h-44 sm:h-52">
        {!hasData ? (
          <ChartEmptyState message="Save scored roles to see your match distribution." />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 4, right: 6, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--color-border)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="range"
                axisLine={false}
                tickLine={false}
                tick={AXIS_STYLE}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={AXIS_STYLE}
              />
              <Tooltip
                cursor={{ fill: "var(--color-surface-tertiary)" }}
                contentStyle={TOOLTIP_CONTENT_STYLE}
                labelStyle={TOOLTIP_LABEL_STYLE}
                itemStyle={TOOLTIP_ITEM_STYLE}
              />
              <Bar
                dataKey="count"
                name="Roles"
                fill="var(--color-accent)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function DashboardInsights({
  jobsOverTimeData,
  matchDistributionData,
}: {
  jobsOverTimeData: DayCount[];
  matchDistributionData: MatchBucket[];
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <details
      onToggle={(e) => setIsOpen(e.currentTarget.open)}
      className="group rounded-2xl border border-border bg-surface shadow-card sm:rounded-[22px]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-secondary/60 sm:px-6 [&::-webkit-details-marker]:hidden">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold text-text-primary sm:text-base">
            Insights
          </span>
          <span className="text-xs text-text-muted">
            Activity &amp; match spread
          </span>
        </div>
        <ChevronDown className="h-4 w-4 text-text-muted transition-transform duration-300 group-open:rotate-180" />
      </summary>

      {isOpen && (
        <div className="animate-fg-fade grid grid-cols-1 gap-4 border-t border-border p-4 sm:gap-5 sm:p-6 lg:grid-cols-2">
          <JobsOverTimeChart data={jobsOverTimeData} />
          <MatchDistributionChart data={matchDistributionData} />
        </div>
      )}
    </details>
  );
}
