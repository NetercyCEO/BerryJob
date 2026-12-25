import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = {
  isAuthenticated?: boolean;
};

export function CTASection({ isAuthenticated = false }: Props) {
  const primaryHref = isAuthenticated ? "/dashboard" : "/login";

  return (
    <section className="landing-hero-glow border-b border-border px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <h2 className="font-display text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[0.98] tracking-[-0.03em] text-text-darkest">
          <span className="line-mask">
            <span className="line">Ready for your next</span>
          </span>
          <span className="line-mask">
            <span className="line">
              <em className="italic-accent text-accent">chapter?</em>
            </span>
          </span>
        </h2>
        <p className="anim-fade mx-auto mt-5 max-w-md text-sm leading-6 text-text-secondary sm:text-base">
          Sign in with your email and find fresh Netherlands roles in minutes.
        </p>
        <div className="anim-fade mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href={primaryHref} className="landing-button-primary">
            {isAuthenticated ? "Go to Dashboard" : "Get Started"}
          </Link>
          <Link
            href={isAuthenticated ? "/find-jobs" : "/login"}
            className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium text-text-primary transition-colors hover:text-accent"
          >
            Browse Roles
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
