const capabilities = [
  {
    label: "Discovery",
    title: "Fresh Netherlands listings",
    detail: "Checks expiry dates & removes stale roles before scoring.",
  },
  {
    label: "Eligibility",
    title: "MBO, HBO & WO awareness",
    detail: "Flags stage roles and MBO student acceptance automatically.",
  },
  {
    label: "Research",
    title: "9-field company briefings",
    detail: "Tech stack, culture, your edge, gaps, and smart questions.",
  },
  {
    label: "Documents",
    title: "Tailored PDF & cover letter",
    detail: "Generates clean A4 resumes and matching letters per job.",
  },
  {
    label: "Tracker",
    title: "Automatic Kanban board",
    detail: "Opened, researched, and tailored jobs save themselves.",
  },
];

export function Features() {
  return (
    <section
      data-motion="calm"
      className="border-b border-border bg-background px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              Included
            </p>
            <h2 className="font-display mt-2 text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.04] tracking-[-0.025em] text-text-darkest">
              Built for calm, focused applications
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-text-secondary">
            Zero copy-pasting, zero extra chat apps — everything happens inside
            one clean workspace.
          </p>
        </div>

        <ul className="divide-y divide-border">
          {capabilities.map((item) => (
            <li
              key={item.label}
              className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-[140px_1fr_1.1fr] sm:items-baseline sm:gap-6"
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-text-muted">
                {item.label}
              </span>
              <h3 className="text-base font-semibold text-text-primary">
                {item.title}
              </h3>
              <p className="text-sm leading-6 text-text-secondary">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
