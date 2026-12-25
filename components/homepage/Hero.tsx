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
      <div className="hero-berry mx-auto h-[clamp(155px,31dvh,290px)] w-[min(88vw,360px)]" />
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
      className="hero landing-hero-glow relative flex min-h-[100dvh] flex-col items-center justify-center overflow-x-clip px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-center sm:px-6 lg:px-8"
    >
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
        aria-pressed={soundOn}
        className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/80 text-text-secondary backdrop-blur-sm transition-colors hover:bg-surface-secondary hover:text-text-primary"
      >
        {soundOn ? (
          <Volume2 className="h-4 w-4 text-accent" />
        ) : (
          <VolumeX className="h-4 w-4 text-text-muted" />
        )}
      </button>

      <div className="hero-stage mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-[clamp(0.75rem,2.2dvh,1.75rem)]">
        <div className="hero-copy flex max-w-3xl flex-col items-center">
          <p className="anim-fade inline-flex items-center rounded-full border border-border bg-surface/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-text-secondary backdrop-blur-sm sm:px-3.5 sm:text-[11px]">
            Netherlands Jobs &amp; MBO Internships
          </p>

          <h1 className="font-display mt-[clamp(0.85rem,2.2dvh,1.5rem)] text-[clamp(2rem,min(8.5vw,6.8dvh),4.6rem)] font-medium leading-[0.98] tracking-[-0.03em] text-text-darkest">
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

          <p className="anim-fade mx-auto mt-[clamp(0.6rem,1.6dvh,1.15rem)] max-w-lg text-[clamp(0.875rem,min(2.4vw,1.95dvh),1.05rem)] leading-[1.55] text-text-secondary">
            Upload your resume once. Match, research, and tailor every
            application in seconds.
          </p>

          <div className="hero-cta anim-fade mt-[clamp(0.9rem,2.4dvh,1.6rem)] flex items-center justify-center">
            <Link
              href={primaryHref}
              onClick={() => triggerNavFeedback()}
              className="landing-button-primary"
            >
              {isAuthenticated ? "Open Dashboard" : "Get Started"}
            </Link>
          </div>
        </div>

        <div className="hero-visual anim-fade flex w-full flex-col items-center">
          <BerryCluster3D className="hero-berry h-[clamp(155px,31dvh,290px)] w-[min(88vw,360px)]" />
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-text-muted sm:text-[11px]">
            Tap the berry
          </p>
        </div>
      </div>
    </section>
  );
}
