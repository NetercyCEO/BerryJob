import { Check, GraduationCap, Sparkles, X } from "lucide-react";

import type { MboAcceptance } from "@/types";

type Props = {
  matchReason: string | null;
  matchedSkills: string[];
  missingSkills: string[];
  acceptsMbo: MboAcceptance;
  mboNotes: string | null;
  isInternship: boolean;
};

function SkillBadge({
  skill,
  type,
}: {
  skill: string;
  type: "matched" | "missing";
}) {
  const isMatched = type === "matched";
  const Icon = isMatched ? Check : X;
  const className = isMatched
    ? "bg-success-lightest text-success-foreground"
    : "bg-accent-muted text-accent";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${className}`}
    >
      <Icon className="h-3 w-3" />
      {skill}
    </span>
  );
}

export function MatchScore({
  matchReason,
  matchedSkills,
  missingSkills,
  acceptsMbo,
  mboNotes,
  isInternship,
}: Props) {
  return (
    <>
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success-lightest">
            <Sparkles className="h-4 w-4 text-success" />
          </div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Match Reasoning
          </h2>
        </div>
        <p className="text-sm leading-6 text-text-primary">
          {matchReason ?? "No match reasoning is available for this role yet."}
        </p>
      </section>

      {(isInternship || mboNotes) && (
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-info-lightest">
                <GraduationCap className="h-4 w-4 text-info-medium" />
              </div>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                MBO &amp; Internship Eligibility
              </h2>
            </div>

            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                acceptsMbo === "yes"
                  ? "bg-success-lightest text-success-foreground"
                  : acceptsMbo === "no"
                    ? "bg-accent-muted text-accent"
                    : "bg-surface-secondary text-text-secondary"
              }`}
            >
              {acceptsMbo === "yes"
                ? "Accepts MBO Students"
                : acceptsMbo === "no"
                  ? "HBO / WO Level"
                  : "MBO Unspecified"}
            </span>
          </div>
          <p className="text-sm leading-6 text-text-secondary">
            {mboNotes ??
              "Ask Muse to analyze the full job post to confirm MBO eligibility."}
          </p>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Skills vs Your Profile
        </h2>

        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-text-muted">
              Matched Skills ({matchedSkills.length})
            </p>
            {matchedSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {matchedSkills.map((skill) => (
                  <SkillBadge key={skill} skill={skill} type="matched" />
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted">No exact matches yet.</p>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-text-muted">
              Gaps to Address ({missingSkills.length})
            </p>
            {missingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {missingSkills.map((skill) => (
                  <SkillBadge key={skill} skill={skill} type="missing" />
                ))}
              </div>
            ) : (
              <p className="text-xs text-text-muted">No gaps flagged.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
