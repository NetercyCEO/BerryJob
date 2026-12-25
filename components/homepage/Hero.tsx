import Link from "next/link";
import { Building2, CheckCircle2, Sparkles, TrendingUp } from "lucide-react";

type Props = {
  isAuthenticated?: boolean;
};

const previewRows = [
  {
    company: "Coolblue",
    role: "Software Developer Stagiair (MBO/HBO)",
    score: 92,
    mbo: "Accepts MBO",
    status: "Interview",
  },
  {
    company: "Bol.com",
    role: "Junior Frontend Developer",
    score: 86,
    mbo: "MBO / HBO",
    status: "Applied",
  },
  {
    company: "Picnic Technologies",
    role: "IT Support & Automation Stage",
    score: 81,
    mbo: "Accepts MBO",
    status: "Saved",
  },
];

export function Hero({ isAuthenticated = false }: Props) {
  const primaryHref = isAuthenticated ? "/dashboard" : "/login";

  return (
    <section className="px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <div className="mx-auto max-w-[1440px] border border-border bg-surface">
        <div className="landing-hero-glow border-b border-border px-6 py-16 text-center sm:px-10 sm:py-20 lg:px-16 lg:py-24">
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-secondary">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Netherlands Jobs &amp; MBO Internships · Works with Muse
            </div>

            <h1 className="text-[clamp(2.65rem,7vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-text-slate">
              Job hunting in NL is hard.
              <br />
              Your tools shouldn&apos;t be.
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-text-secondary sm:text-lg">
              Find Netherlands jobs and MBO-eligible internships synced to your
              resume, research every company automatically, tailor PDF resumes
              and cover letters with Muse AI, and track every application.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href={primaryHref} className="landing-button-primary">
                Get Started
                <span className="ml-2 text-xs">&gt;</span>
              </Link>
              <Link
                href={isAuthenticated ? "/find-jobs" : "/login"}
                className="landing-button-secondary"
              >
                Find Your First Match
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-surface-tertiary px-4 pt-8 sm:px-8 sm:pt-10 lg:px-14 lg:pt-12">
          <div className="landing-browser-shadow mx-auto max-w-5xl overflow-hidden rounded-t-[26px] border-x border-t border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border bg-surface-secondary px-5 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-border-muted" />
                <span className="h-2.5 w-2.5 rounded-full bg-border-muted" />
                <span className="h-2.5 w-2.5 rounded-full bg-border-muted" />
              </div>
              <span className="rounded-md border border-border bg-surface px-3 py-0.5 text-xs text-text-muted">
                berryjob.vercel.app/dashboard
              </span>
              <span className="text-xs font-medium text-accent">Muse AI</span>
            </div>

            <div className="p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: "NL Jobs Found", value: "42", note: "Last 30 days" },
                  { label: "Avg. Match Rate", value: "84%", note: "Muse scored" },
                  { label: "MBO Internships", value: "18", note: "Eligible roles" },
                  { label: "Active Tracker", value: "9", note: "In progress" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <p className="text-xs font-medium text-text-secondary">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 text-2xl font-semibold text-text-primary">
                      {stat.value}
                    </p>
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-success-lightest px-1.5 py-0.5 text-[11px] font-medium text-success-darker">
                      <TrendingUp className="h-3 w-3" />
                      {stat.note}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 overflow-hidden rounded-xl border border-border">
                <div className="grid grid-cols-[1.1fr_1.8fr_0.8fr_0.9fr_0.8fr] border-b border-border bg-surface-secondary px-4 py-2.5 text-[11px] font-medium uppercase tracking-wide text-text-secondary">
                  <span>Company</span>
                  <span>Role</span>
                  <span>Match</span>
                  <span>MBO</span>
                  <span>Status</span>
                </div>
                <div className="divide-y divide-border bg-surface">
                  {previewRows.map((row) => (
                    <div
                      key={row.company}
                      className="grid grid-cols-[1.1fr_1.8fr_0.8fr_0.9fr_0.8fr] items-center px-4 py-3 text-xs sm:text-sm"
                    >
                      <span className="flex items-center gap-2 font-medium text-text-primary">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-secondary text-text-secondary">
                          <Building2 className="h-3.5 w-3.5" />
                        </span>
                        {row.company}
                      </span>
                      <span className="truncate pr-2 text-text-dark">
                        {row.role}
                      </span>
                      <span className="font-semibold text-success">
                        {row.score}%
                      </span>
                      <span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-lightest px-2 py-0.5 text-[11px] font-medium text-success-foreground">
                          <CheckCircle2 className="h-3 w-3" />
                          {row.mbo}
                        </span>
                      </span>
                      <span>
                        <span className="rounded-full bg-accent-light px-2.5 py-0.5 text-[11px] font-medium text-accent">
                          {row.status}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
