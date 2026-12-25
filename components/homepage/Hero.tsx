"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const BerryCluster3D = dynamic(
  () => import("@/components/3d/BerryCluster3D").then((m) => m.BerryCluster3D),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto h-[240px] w-full max-w-[380px] sm:h-[290px] lg:h-[320px]" />
    ),
  },
);

type Props = {
  isAuthenticated?: boolean;
};

export function Hero({ isAuthenticated = false }: Props) {
  const primaryHref = isAuthenticated ? "/dashboard" : "/login";

  return (
    <section
      data-motion="hero"
      className="hero landing-hero-glow relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-x-clip border-b border-border px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <p className="anim-fade inline-flex items-center rounded-full border border-border bg-surface/80 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-text-secondary backdrop-blur-sm">
          Netherlands Jobs &amp; MBO Internships
        </p>

        <h1 className="font-display mt-6 text-[clamp(2.75rem,7vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.03em] text-text-darkest">
          <span className="line-mask">
            <span className="line">Find your next</span>
          </span>
          <span className="line-mask">
            <span className="line">
              Dutch role,{" "}
              <em className="italic-accent text-accent">effortlessly.</em>
            </span>
          </span>
        </h1>

        <p className="anim-fade mx-auto mt-5 max-w-xl text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
          Upload your resume once. Match, research, and tailor every application
          in seconds.
        </p>

        <div className="anim-fade mt-7 flex flex-wrap items-center justify-center gap-4">
          <Link href={primaryHref} className="landing-button-primary">
            {isAuthenticated ? "Open Dashboard" : "Get Started"}
          </Link>
          <Link
            href={isAuthenticated ? "/find-jobs" : "/login"}
            className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium text-text-primary transition-colors hover:text-accent"
          >
            Find Jobs
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="anim-fade mt-6 w-full sm:mt-8">
        <BerryCluster3D />
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">
          Tap the berry
        </p>
      </div>
    </section>
  );
}
