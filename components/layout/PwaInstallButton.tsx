"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { isIOSDevice, triggerNavFeedback } from "@/lib/feedback";

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

/**
 * Compact PWA install guide for iOS Safari only.
 * Chrome/Edge Desktop and Android use the browser's native install banner
 * without intercepting `beforeinstallprompt`.
 */
export function PwaInstallButton() {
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

    const onAppInstalled = () => {
      setInstalled(true);
      setShowIosHint(false);
    };

    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (installed || !canShowIos) {
    return null;
  }

  function handleClick() {
    triggerNavFeedback();
    setShowIosHint((prev) => !prev);
  }

  return (
    <div className="relative">
      <HapticBox overlayClassName="rounded-full" onTap={handleClick}>
        <button
          type="button"
          onClick={handleClick}
          aria-label="Install BerryJob app"
          title="Install app"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 text-xs font-medium text-text-primary transition-colors duration-300 hover:bg-surface-secondary sm:px-3"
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
              className="rounded-full p-0.5 text-text-muted transition-colors duration-300 hover:bg-surface-secondary hover:text-text-primary"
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
