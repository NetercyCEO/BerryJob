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

  if (isComplete) {
    return <h1 className="sr-only">Profile</h1>;
  }

  return (
    <header className="flex items-center justify-between gap-4">
      <h1 className="sr-only">Profile</h1>
      <div className="min-w-0">
        {shown.length > 0 && (
          <p className="truncate text-xs text-text-muted">
            Next up: {shown.join(", ")}
            {remainingCount > 0 ? ` + ${remainingCount} more` : ""}.
          </p>
        )}
      </div>

      <MatchRing
        score={completionPercent}
        size={42}
        animate
        className="flex-shrink-0"
      />
    </header>
  );
}
