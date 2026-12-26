"use client";

import Link from "next/link";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";

type Props = {
  savedCount: number;
  appliedCount: number;
  interviewCount: number;
  offerCount: number;
  avgMatchRate: number;
};

type StageItem = {
  key: "saved" | "applied" | "interview" | "offer";
  label: string;
  count: number;
  dotClass: string;
  borderClass: string;
};

export function StatsBar({
  savedCount,
  appliedCount,
  interviewCount,
  offerCount,
  avgMatchRate,
}: Props) {
  const totalTracked = savedCount + appliedCount + interviewCount + offerCount;

  const stages: StageItem[] = [
    {
      key: "saved",
      label: "Saved",
      count: savedCount,
      dotClass: "bg-text-muted",
      borderClass: "border-b border-r border-border sm:border-b-0",
    },
    {
      key: "applied",
      label: "Applied",
      count: appliedCount,
      dotClass: "bg-info",
      borderClass: "border-b border-border sm:border-b-0 sm:border-r",
    },
    {
      key: "interview",
      label: "Interview",
      count: interviewCount,
      dotClass: "bg-accent",
      borderClass: "border-r border-border",
    },
    {
      key: "offer",
      label: "Offer",
      count: offerCount,
      dotClass: "bg-success",
      borderClass: "",
    },
  ];

  return (
    <section
      aria-label="Application pipeline"
      className="rounded-2xl border border-border bg-surface shadow-card sm:rounded-[22px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 sm:px-6">
        <h2 className="text-sm font-semibold text-text-primary sm:text-base">
          Pipeline
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-secondary px-3 py-1 text-xs font-medium tabular-nums text-text-secondary">
          <span>Avg match</span>
          <span className="font-semibold text-text-primary">
            {avgMatchRate > 0 ? `${avgMatchRate}%` : "—"}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-2 overflow-hidden rounded-b-2xl border-t border-border sm:grid-cols-4 sm:rounded-b-[22px]">
        {stages.map((stage, idx) => (
          <HapticBox
            key={stage.key}
            className={`relative block h-full ${stage.borderClass}`}
            overlayClassName="rounded-none"
          >
            <Link
              href={`/tracker?tab=${stage.key}`}
              onClick={() => triggerNavFeedback()}
              style={{ animationDelay: `${idx * 35}ms` }}
              className="animate-fg-fade group flex h-full flex-col justify-between gap-2 px-5 py-4 transition-colors duration-200 hover:bg-surface-secondary sm:px-6 sm:py-5"
            >
              <span className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary transition-transform duration-200 group-hover:-translate-y-0.5">
                <span
                  className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${stage.dotClass}`}
                />
                <span>{stage.label}</span>
              </span>
              <span className="text-2xl font-semibold tabular-nums leading-8 tracking-tight text-text-primary transition-transform duration-200 group-hover:-translate-y-0.5 sm:text-3xl sm:leading-9">
                {totalTracked === 0 ? "—" : stage.count}
              </span>
            </Link>
          </HapticBox>
        ))}
      </div>
    </section>
  );
}
