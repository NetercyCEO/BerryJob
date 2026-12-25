"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";

import {
  isSoundEnabled,
  setSoundEnabled,
  subscribeSoundEnabled,
  triggerNavFeedback,
} from "@/lib/feedback";

const BerryCluster3D = dynamic(
  () => import("@/components/3d/BerryCluster3D").then((m) => m.BerryCluster3D),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto h-[230px] w-full max-w-[360px] sm:h-[280px] lg:h-[310px]" />
    ),
  },
);

type Props = {
  isAuthenticated?: boolean;
};

export function Hero({ isAuthenticated = false }: Props) {
  const primaryHref = isAuthenticated ? "/dashboard" : "/login";
  const soundOn = useSyncExternalStore(
    subscribeSoundEnabled,
    isSoundEnabled,
    () => true,
  );

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    if (next) {
      triggerNavFeedback();
    }
  }

  return (
    <section
      data-motion="hero"
      className="hero landing-hero-glow relative flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip px-4 py-10 text-center sm:px-6 sm:py-12 lg:px-8"
    >
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
        aria-pressed={soundOn}
        className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/80 text-text-secondary backdrop-blur-sm transition-colors hover:bg-surface-secondary hover:text-text-primary sm:right-6 sm:top-6"
      >
        {soundOn ? (
          <Volume2 className="h-4 w-4 text-accent" />
        ) : (
          <VolumeX className="h-4 w-4 text-text-muted" />
        )}
      </button>

      <div className="mx-auto max-w-3xl">
        <p className="anim-fade inline-flex items-center rounded-full border border-border bg-surface/80 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-text-secondary backdrop-blur-sm">
          Netherlands Jobs &amp; MBO Internships
        </p>

        <h1 className="font-display mt-5 text-[clamp(2.75rem,7vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.03em] text-text-darkest">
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

        <p className="anim-fade mx-auto mt-4 max-w-xl text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
          Upload your resume once. Match, research, and tailor every application
          in seconds.
        </p>

        <div className="anim-fade mt-5 flex items-center justify-center">
          <Link
            href={primaryHref}
            onClick={() => triggerNavFeedback()}
            className="landing-button-primary"
          >
            {isAuthenticated ? "Open Dashboard" : "Get Started"}
          </Link>
        </div>
      </div>

      <div className="anim-fade mt-4 w-full sm:mt-6">
        <BerryCluster3D />
        <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">
          Tap the berry
        </p>
      </div>
    </section>
  );
}
