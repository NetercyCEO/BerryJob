import { BriefcaseBusiness, CheckCircle2, FileText, KanbanSquare } from "lucide-react";

const workflowItems = [
  {
    title: "Find Netherlands roles & MBO internships",
    description:
      "Search Adzuna NL with job titles synced directly from your resume. Toggle Internship (Stage) and MBO student acceptance filters in one click.",
  },
  {
    title: "Tailor resumes & cover letters per job",
    description:
      "Upload your base resume once. For any job, BerryJob AI writes a tailored single-page PDF resume and custom cover letter matched to the posting.",
  },
  {
    title: "Track every stage in Kanban",
    description:
      "Move opportunities across Saved, Applied, Interview, Offer, and Rejected with notes so nothing slips through the cracks.",
  },
];

const kanbanPreview = [
  { title: "Saved", count: 4, role: "Frontend Stage · Utrecht" },
  { title: "Applied", count: 3, role: "Junior Dev · Amsterdam" },
  { title: "Interview", count: 2, role: "IT Support Stage · Rotterdam" },
];

export function HowItWorks() {
  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="landing-panel landing-grid mx-auto grid max-w-[1440px] overflow-hidden lg:grid-cols-[1fr_1.08fr]">
        <div className="bg-surface">
          <div className="border-b border-border px-9 py-9 sm:px-12 sm:py-12 lg:px-14 lg:py-16">
            <h2 className="max-w-md text-[clamp(2.1rem,4.5vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-text-slate">
              Manage Your Job Search With Ease
            </h2>
          </div>

          <div>
            {workflowItems.map((item, index) => (
              <div
                key={item.title}
                className="border-b border-border px-9 py-7 sm:px-12 lg:px-14"
              >
                <div
                  className={`max-w-md ${
                    index === 0 ? "border-l-2 border-accent pl-5" : "pl-5"
                  }`}
                >
                  <h3 className="text-lg font-semibold text-text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center bg-surface-tertiary px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-16">
          <div className="landing-card-shadow w-full max-w-[560px] rounded-[24px] border border-border bg-surface p-6">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <KanbanSquare className="h-4 w-4 text-accent" />
                Application Tracker Preview
              </div>
              <span className="rounded-full bg-info-lightest px-2.5 py-0.5 text-xs font-medium text-info-foreground">
                Netherlands
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {kanbanPreview.map((col) => (
                <div
                  key={col.title}
                  className="rounded-xl border border-border bg-surface-secondary p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                      {col.title}
                    </span>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-text-muted">
                      {col.count}
                    </span>
                  </div>
                  <div className="mt-3 rounded-lg border border-border bg-surface p-3">
                    <BriefcaseBusiness className="h-4 w-4 text-accent" />
                    <p className="mt-2 text-xs font-medium leading-4 text-text-primary">
                      {col.role}
                    </p>
                    <div className="mt-2 flex items-center gap-1 text-[11px] text-success-foreground">
                      <CheckCircle2 className="h-3 w-3" />
                      MBO friendly
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-accent-muted px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-accent">
                <FileText className="h-4 w-4" />
                Tailored PDF resume &amp; cover letter ready
              </div>
              <span className="text-xs font-semibold text-accent">91% fit</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
