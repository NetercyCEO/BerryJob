import { Code2, KeyRound, Search, Sparkles } from "lucide-react";

const featureItems = [
  {
    title: "Understand your match & MBO fit",
    description:
      "Every role is scored 0–100 against your actual profile with matched skills, missing skills, and clear MBO internship eligibility notes.",
  },
  {
    title: "Automatic company research dossiers",
    description:
      "BerryJob fetches the employer's public pages and turns them into a 9-field briefing: tech stack, culture, your edge, gaps, and smart interview questions.",
  },
  {
    title: "Bring your own Muse AI key",
    description:
      "Your personal Muse API key powers every AI workflow and stays encrypted in your private database record—no platform lock-in.",
  },
];

export function Features() {
  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="landing-panel landing-grid mx-auto grid max-w-[1440px] overflow-hidden lg:grid-cols-[1.02fr_1fr]">
        <div className="flex items-center justify-center bg-surface-tertiary px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-16">
          <div className="w-full max-w-[560px] rounded-[24px] border border-border bg-surface p-6 shadow-card">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-muted text-accent">
                  <Search className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-text-primary">
                    Company Research Dossier
                  </p>
                  <p className="text-xs text-text-muted">
                    Synthesized from public pages + your profile
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-success-lightest px-2.5 py-0.5 text-xs font-medium text-success-foreground">
                Ready
              </span>
            </div>

            <div className="mt-4 grid gap-3">
              <div className="rounded-xl border border-border bg-surface-secondary p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  <Code2 className="h-3.5 w-3.5 text-info-medium" />
                  Tech Stack Signals
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {["TypeScript", "Next.js", "PostgreSQL", "Docker"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-medium text-accent"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface-secondary p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  Your Edge
                </div>
                <p className="mt-2 text-xs leading-5 text-text-primary">
                  Your hands-on React projects and internship availability align
                  directly with the team&apos;s customer portal roadmap.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-border bg-info-lightest px-4 py-3 text-xs font-medium text-info-foreground">
                <KeyRound className="h-4 w-4" />
                Powered by your encrypted BYOK Muse AI key
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface">
          <div className="border-b border-border px-9 py-9 sm:px-12 sm:py-12 lg:px-14 lg:py-16">
            <h2 className="max-w-lg text-[clamp(2.1rem,4.5vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-text-slate">
              Built for smarter applications
            </h2>
          </div>

          <div>
            {featureItems.map((item, index) => (
              <div
                key={item.title}
                className="border-b border-border px-9 py-7 sm:px-12 lg:px-14"
              >
                <div
                  className={`max-w-md ${
                    index === 1 ? "border-l-2 border-success pl-5" : "pl-5"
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
      </div>
    </section>
  );
}
