import { Check } from "lucide-react";

import { MatchRing } from "@/components/ui/MatchRing";
import type { MissingField } from "@/types";

type Props = {
  completionPercent: number;
  missingFields: MissingField[];
};

const FRIENDLY_LABELS: Record<MissingField, string> = {
  "FULL NAME": "full name",
  PHONE: "phone",
  LOCATION: "location",
  "JOB TITLE": "current role",
  "EXPERIENCE LEVEL": "experience level",
  "YEARS EXP": "years of experience",
  SKILLS: "skills",
  "WORK EXPERIENCE": "work experience",
  EDUCATION: "education",
};

export function ProfileAttentionBanner({
  completionPercent,
  missingFields,
}: Props) {
  const isComplete = completionPercent >= 100;
  const shown = missingFields
    .slice(0, 3)
    .map((field) => FRIENDLY_LABELS[field] ?? field.toLowerCase());
  const remainingCount = Math.max(0, missingFields.length - shown.length);

  return (
    <header className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="page-title">Profile</h1>
        {!isComplete && shown.length > 0 && (
          <p className="mt-1 truncate text-xs text-text-muted">
            Next up: {shown.join(", ")}
            {remainingCount > 0 ? ` + ${remainingCount} more` : ""}.
          </p>
        )}
      </div>

      {isComplete ? (
        <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-success-light bg-success-lightest px-3 py-1 text-xs font-medium text-success-foreground">
          <Check className="h-3.5 w-3.5" />
          Complete
        </span>
      ) : (
        <MatchRing
          score={completionPercent}
          size={42}
          animate
          className="flex-shrink-0"
        />
      )}
    </header>
  );
}
