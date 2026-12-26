"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Download, Volume2, VolumeX } from "lucide-react";

import { HapticBox, IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import {
  isSoundEnabled,
  setSoundEnabled,
  subscribeSoundEnabled,
  triggerNavFeedback,
} from "@/lib/feedback";
import {
  getPwaState,
  getServerPwaState,
  openInstallModal,
  subscribePwaState,
  triggerPwaDownload,
} from "@/lib/pwa";
import { showToast } from "@/lib/toast";

const BerryCluster3D = dynamic(
  () => import("@/components/3d/BerryCluster3D").then((m) => m.BerryCluster3D),
  {
    ssr: false,
    loading: () => (
      <div className="hero-berry mx-auto h-[clamp(195px,37dvh,340px)] w-[min(90vw,420px)]" />
    ),
  },
);

type Props = {
  isAuthenticated?: boolean;
};

export function Hero({ isAuthenticated = false }: Props) {
  const router = useRouter();
  const primaryHref = isAuthenticated ? "/dashboard" : "/login";
  const soundOn = useSyncExternalStore(
    subscribeSoundEnabled,
    isSoundEnabled,
    () => true,
  );
  const pwa = useSyncExternalStore(
    subscribePwaState,
    getPwaState,
    getServerPwaState,
  );

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    if (next) {
      triggerNavFeedback();
    }
  }

  function handleDownloadClick() {
    triggerNavFeedback();
    if (pwa.canNativePrompt) {
      void triggerPwaDownload().then((outcome) => {
        if (outcome === "accepted") {
          showToast({ message: "Installing BerryJob…", tone: "success" });
        }
      });
      return;
    }
    openInstallModal(false);
  }

  const showDownloadIcon = pwa.mounted && !pwa.isStandalone && !pwa.isInstalled;

  return (
    <section
      data-motion="hero"
      className="hero landing-hero-glow relative flex min-h-[100dvh] flex-col items-center justify-center overflow-x-clip px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-center sm:px-6 lg:px-8"
    >
      {showDownloadIcon && (
        <div className="absolute left-[max(1rem,env(safe-area-inset-left))] top-[max(1rem,env(safe-area-inset-top))] z-10">
          <HapticBox overlayClassName="rounded-full" onTap={handleDownloadClick}>
            <button
              type="button"
              data-feedback="custom"
              onClick={handleDownloadClick}
              aria-label="Download the app"
              title="Download the app"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/80 text-text-secondary backdrop-blur-sm transition-colors hover:bg-surface-secondary hover:text-text-primary"
            >
              <Download className="h-4 w-4 text-accent" aria-hidden="true" />
            </button>
          </HapticBox>
        </div>
      )}

      <div className="absolute right-[max(1rem,env(safe-area-inset-right))] top-[max(1rem,env(safe-area-inset-top))] z-10 flex items-center gap-2">
        <ThemeToggle className="bg-surface/80 backdrop-blur-sm" />
        <div className="relative inline-flex">
          <button
            type="button"
            data-feedback="custom"
            onClick={toggleSound}
            aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={soundOn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/80 text-text-secondary backdrop-blur-sm transition-colors hover:bg-surface-secondary hover:text-text-primary"
          >
            {soundOn ? (
              <Volume2 className="h-4 w-4 text-accent" />
            ) : (
              <VolumeX className="h-4 w-4 text-text-muted" />
            )}
          </button>
          <IOSHapticOverlay
            className="rounded-full"
            stopPropagation
            onTap={toggleSound}
          />
        </div>
      </div>

      <div className="hero-stage mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-[clamp(1.75rem,4.8dvh,3.5rem)]">
        <div className="hero-copy flex max-w-3xl flex-col items-center">
          <h1 className="font-display text-[clamp(2.35rem,min(9vw,8.2dvh),5.4rem)] font-medium leading-[1.02] tracking-[-0.03em] text-text-darkest">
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

          <div className="hero-cta anim-fade mt-[clamp(1.75rem,4.5dvh,3rem)] flex items-center justify-center">
            <HapticBox
              overlayClassName="rounded-full"
              onTap={() => {
                triggerNavFeedback();
                router.push(primaryHref);
              }}
            >
              <Link
                href={primaryHref}
                onClick={() => triggerNavFeedback()}
                className="landing-button-primary"
              >
                {isAuthenticated ? "Open Dashboard" : "Get Started"}
              </Link>
            </HapticBox>
          </div>
        </div>

        <div className="hero-visual anim-fade flex w-full flex-col items-center">
          <BerryCluster3D className="hero-berry h-[clamp(195px,37dvh,340px)] w-[min(90vw,420px)]" />
        </div>
      </div>
    </section>
  );
}
