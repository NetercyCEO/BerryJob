import type { MissingField } from "@/types";

type Props = {
  completionPercent: number;
  missingFields: MissingField[];
};

const FRIENDLY_LABELS: Record<MissingField, string> = {
  "FULL NAME": "Full name",
  PHONE: "Phone",
  LOCATION: "Location",
  "JOB TITLE": "Current role",
  "EXPERIENCE LEVEL": "Experience level",
  "YEARS EXP": "Years of experience",
  SKILLS: "Skills",
  "WORK EXPERIENCE": "Work experience",
  EDUCATION: "Education",
};

export function ProfileAttentionBanner({
  completionPercent,
  missingFields,
}: Props) {
  if (completionPercent === 100) return null;

  const shown = missingFields
    .slice(0, 3)
    .map((field) => FRIENDLY_LABELS[field] ?? field.toLowerCase());
  const remainingCount = Math.max(0, missingFields.length - shown.length);

  return (
    <section className="rounded-2xl border border-border bg-surface px-5 py-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-text-primary">
          Profile progress
        </p>
        <span className="text-sm font-semibold text-accent">
          {completionPercent}%
        </span>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-tertiary">
        <div
          className="h-full rounded-full bg-accent transition-all duration-300"
          style={{ width: `${Math.max(4, Math.min(100, completionPercent))}%` }}
        />
      </div>

      {shown.length > 0 && (
        <p className="mt-2 text-xs text-text-muted">
          Next up: {shown.join(", ")}
          {remainingCount > 0 ? ` + ${remainingCount} more` : ""}.
        </p>
      )}
    </section>
  );
}
