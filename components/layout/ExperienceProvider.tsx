"use client";

import { usePathname } from "next/navigation";
import React, { useEffect } from "react";

import { initAudioWarmup, triggerNavFeedback } from "@/lib/feedback";
import { initPwaInstallCapture } from "@/lib/pwa";
import { isAccountRoute } from "@/lib/routes";
import { subscribeTheme, syncThemeAssets } from "@/lib/theme";
import { InstallAppModal } from "./InstallAppModal";
import { Navbar } from "./Navbar";
import { PageLoader } from "./PageLoader";
import { Toaster } from "./Toaster";

type Props = {
  children: React.ReactNode;
};

/**
 * Global client shell installing FlowGen-style Web Audio warmup,
 * iOS Taptic Engine listeners, gentle delegated tap chimes, the
 * GPU-composited session PageLoader, universal PWA install capture,
 * and the persistent account Navbar.
 */
export function ExperienceProvider({ children }: Props) {
  const pathname = usePathname() ?? "/";
  const showAccountNav = isAccountRoute(pathname);

  useEffect(() => {
    const cleanupWarmup = initAudioWarmup();
    const cleanupPwa = initPwaInstallCapture();
    syncThemeAssets();
    const unsubscribeTheme = subscribeTheme(() => {});

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-ios-haptic="true"]')) return;
      const interactive = target.closest(
        'button, a, [role="button"], summary',
      ) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.dataset.feedback === "custom") return;
      if (
        interactive.hasAttribute("disabled") ||
        interactive.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }
      triggerNavFeedback();
    };

    document.addEventListener("click", onClick, { passive: true });

    return () => {
      document.removeEventListener("click", onClick);
      unsubscribeTheme();
      cleanupPwa();
      cleanupWarmup();
    };
  }, []);

  return (
    <>
      <PageLoader />
      {showAccountNav && <Navbar isAuthenticated />}
      {showAccountNav ? (
        <div key={pathname} className="animate-fg-route flex flex-1 flex-col">
          {children}
        </div>
      ) : (
        children
      )}
      <InstallAppModal />
      <Toaster />
    </>
  );
}
