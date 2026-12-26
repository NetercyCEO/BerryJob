"use client";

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

const AXIS_STYLE = { fill: "var(--color-chart-axis)", fontSize: 11 };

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
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
      <h2 className="text-sm font-semibold leading-5 text-text-primary sm:text-base sm:leading-6">
        Company Research Activity
      </h2>
      <div className="mt-4 h-44 sm:mt-6 sm:h-56">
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
                cursor={{ fill: "var(--color-surface-secondary)" }}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                  fontSize: 12,
                }}
              />
              <Bar
                dataKey="count"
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
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
      <h2 className="text-sm font-semibold leading-5 text-text-primary sm:text-base sm:leading-6">
        Jobs Found Over Time (Last 7 Days)
      </h2>
      <div className="mt-4 h-44 sm:mt-6 sm:h-56">
        {!hasData ? (
          <ChartEmptyState message="No jobs saved in the last 7 days yet." />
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
                    stopOpacity={0.22}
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
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="var(--color-accent)"
                strokeWidth={2.5}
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
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
      <h2 className="text-sm font-semibold leading-5 text-text-primary sm:text-base sm:leading-6">
        Match Score Distribution
      </h2>
      <div className="mt-4 h-44 sm:mt-6 sm:h-56">
        {!hasData ? (
          <ChartEmptyState message="Save scored jobs to see your match score distribution." />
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
                cursor={{ fill: "var(--color-surface-secondary)" }}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                  fontSize: 12,
                }}
              />
              <Bar
                dataKey="count"
                fill="var(--color-success)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
