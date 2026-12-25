"use client";

import React, { useEffect } from "react";

import { initAudioWarmup, triggerNavFeedback } from "@/lib/feedback";
import { PageLoader } from "./PageLoader";

type Props = {
  children: React.ReactNode;
};

/**
 * Global client shell installing FlowGen-style Web Audio warmup,
 * iOS Taptic Engine listeners, gentle delegated tap chimes, and the
 * GPU-composited session PageLoader.
 */
export function ExperienceProvider({ children }: Props) {
  useEffect(() => {
    const cleanupWarmup = initAudioWarmup();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, a, [role="button"]',
      ) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.dataset.feedback === "custom") return;
      if (interactive.hasAttribute("disabled")) return;
      triggerNavFeedback();
    };

    document.addEventListener("click", onClick, { passive: true });

    return () => {
      document.removeEventListener("click", onClick);
      cleanupWarmup();
    };
  }, []);

  return (
    <>
      <PageLoader />
      {children}
    </>
  );
}
