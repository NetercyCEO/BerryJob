"use client";

import { useSyncExternalStore } from "react";
import { Download } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import {
  getPwaState,
  getServerPwaState,
  openInstallModal,
  subscribePwaState,
  triggerPwaDownload,
} from "@/lib/pwa";
import { showToast } from "@/lib/toast";

/**
 * Universal circular PWA download icon for all browsers (iOS, Android, Desktop).
 * Hidden when already running as an installed standalone app.
 */
export function PwaInstallButton() {
  const pwa = useSyncExternalStore(
    subscribePwaState,
    getPwaState,
    getServerPwaState,
  );

  if (!pwa.mounted || pwa.isStandalone || pwa.isInstalled) {
    return null;
  }

  function handleClick() {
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

  return (
    <HapticBox overlayClassName="rounded-full" onTap={handleClick}>
      <button
        type="button"
        data-feedback="custom"
        onClick={handleClick}
        aria-label="Download the app"
        title="Download the app"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors duration-300 hover:bg-surface-secondary hover:text-text-primary"
      >
        <Download className="h-[18px] w-[18px] text-accent" aria-hidden="true" />
      </button>
    </HapticBox>
  );
}
