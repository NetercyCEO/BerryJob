"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { isIOSDevice, triggerNavFeedback } from "@/lib/feedback";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

/**
 * Compact cross-platform PWA install button for the Navbar:
 * - Android / Desktop Chrome & Edge: triggers native `beforeinstallprompt`.
 * - iOS Safari: opens a clean 1-line "Share -> Add to Home Screen" tip.
 * - Already installed (standalone mode): renders nothing.
 */
export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [canShowIos, setCanShowIos] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      if (isStandaloneMode()) {
        setInstalled(true);
        return;
      }
      if (isIOSDevice()) {
        setCanShowIos(true);
      }
    });

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowIosHint(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (installed || (!deferredPrompt && !canShowIos)) {
    return null;
  }

  async function handleClick() {
    triggerNavFeedback();

    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }

    setShowIosHint((prev) => !prev);
  }

  return (
    <div className="relative">
      <HapticBox
        overlayClassName="rounded-full"
        onTap={() => void handleClick()}
      >
        <button
          type="button"
          onClick={() => void handleClick()}
          aria-label="Install BerryJob app"
          title="Install app"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary sm:px-3"
        >
          <Download className="h-3.5 w-3.5 text-accent" />
          <span className="hidden sm:inline">Install</span>
        </button>
      </HapticBox>

      {showIosHint && (
        <div
          role="dialog"
          aria-label="Install BerryJob on iPhone"
          className="absolute right-0 top-11 z-50 w-64 rounded-2xl border border-border bg-surface p-3.5 shadow-card"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold text-text-primary">
              Install BerryJob
            </p>
            <button
              type="button"
              onClick={() => setShowIosHint(false)}
              aria-label="Close install tip"
              className="rounded-full p-0.5 text-text-muted hover:bg-surface-secondary hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs leading-5 text-text-secondary">
            <span>
              Tap <Share className="inline h-3.5 w-3.5 text-accent" /> Share,
              then <strong className="text-text-primary">Add to Home Screen</strong>.
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
