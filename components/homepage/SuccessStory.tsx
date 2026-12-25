export function SuccessStory() {
  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="landing-panel mx-auto max-w-[1440px] bg-surface px-6 py-16 text-center sm:px-10 sm:py-20 lg:px-16 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Why BerryJob
        </p>

        <blockquote className="mx-auto mt-8 max-w-4xl text-[clamp(1.85rem,4vw,3rem)] font-medium leading-[1.2] tracking-[-0.035em] text-text-slate">
          &ldquo;Instead of scrolling dozens of Dutch job boards guessing which
          internships accept MBO students, I upload my resume once and let
          BerryJob AI shortlist, research, and tailor every application.&rdquo;
        </blockquote>

        <div className="mt-9 flex items-center justify-center gap-3">
          <div className="logo-gradient flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-accent-foreground">
            BJ
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-text-primary">
              BerryJob Workflow
            </p>
            <p className="text-sm text-text-secondary">
              Netherlands Job &amp; Stage Assistant
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
