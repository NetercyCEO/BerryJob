import { ExternalLink, FileText } from "lucide-react";

type Props = {
  aboutRole: string | null;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  benefits: string[];
  sourceUrl: string | null;
};

type BulletSection = {
  title: string;
  items: string[];
};

function isTruncatedPreview(description: string | null): boolean {
  if (!description) return false;
  const trimmed = description.trim();
  return trimmed.endsWith("…") || trimmed.endsWith("...");
}

function BulletList({ section }: { section: BulletSection }) {
  if (section.items.length === 0) return null;

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold leading-5 text-text-primary">
        {section.title}
      </h3>
      <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-text-primary">
        {section.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function JobDescription({
  aboutRole,
  responsibilities,
  requirements,
  niceToHave,
  benefits,
  sourceUrl,
}: Props) {
  const showFullLink = isTruncatedPreview(aboutRole) && sourceUrl;
  const sections: BulletSection[] = [
    { title: "Responsibilities", items: responsibilities },
    { title: "Requirements", items: requirements },
    { title: "Nice to Have", items: niceToHave },
    { title: "Benefits", items: benefits },
  ];

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-secondary text-text-secondary">
          <FileText className="h-4 w-4" />
        </div>
        <h2 className="text-base font-semibold text-text-primary">
          Job Description
        </h2>
      </div>

      <p className="whitespace-pre-line text-sm leading-6 text-text-primary">
        {aboutRole ?? "No job description saved."}
      </p>

      {sections.map((section) => (
        <BulletList key={section.title} section={section} />
      ))}

      {showFullLink && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-4 py-3">
          <p className="text-xs text-text-secondary">
            Adzuna returns a short preview snippet for this listing. Open the
            original posting to read the full description.
          </p>
          <a
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-secondary"
          >
            View Full Job Post
            <ExternalLink className="h-3.5 w-3.5 text-text-muted" />
          </a>
        </div>
      )}
    </section>
  );
}
