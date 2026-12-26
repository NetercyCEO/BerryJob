"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { Download, MoreVertical, Share, X } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import {
  closeInstallModal,
  getPwaState,
  getServerPwaState,
  hasDismissedInstallPopup,
  openInstallModal,
  subscribePwaState,
  triggerPwaDownload,
  type PwaPlatform,
} from "@/lib/pwa";
import { isAccountRoute } from "@/lib/routes";
import { isLoaderActive, subscribeLoaderActive } from "@/lib/sceneReady";
import { getTheme, subscribeTheme } from "@/lib/theme";
import { showToast } from "@/lib/toast";

function FallbackHintText({ platform }: { platform: PwaPlatform }) {
  if (platform === "ios") {
    return (
      <>
        Tap{" "}
        <Share
          className="mx-0.5 inline h-3.5 w-3.5 text-accent"
          aria-hidden="true"
        />{" "}
        Share, then{" "}
        <strong className="font-semibold text-text-primary">
          Add to Home Screen
        </strong>
      </>
    );
  }
  if (platform === "android") {
    return (
      <>
        Tap{" "}
        <MoreVertical
          className="mx-0.5 inline h-3.5 w-3.5 text-accent"
          aria-hidden="true"
        />{" "}
        menu, then{" "}
        <strong className="font-semibold text-text-primary">Install app</strong>
      </>
    );
  }
  if (platform === "desktop-safari") {
    return (
      <>
        Click{" "}
        <strong className="font-semibold text-text-primary">
          File → Add to Dock
        </strong>
      </>
    );
  }
  return (
    <>
      Click the{" "}
      <strong className="font-semibold text-text-primary">Install</strong> icon
      in the address bar
    </>
  );
}

export function InstallAppModal() {
  const pathname = usePathname() ?? "/";
  const pwa = useSyncExternalStore(
    subscribePwaState,
    getPwaState,
    getServerPwaState,
  );
  const theme = useSyncExternalStore(
    subscribeTheme,
    getTheme,
    () => "dark" as const,
  );
  const loaderActive = useSyncExternalStore(
    subscribeLoaderActive,
    isLoaderActive,
    () => false,
  );

  // Auto-open once per browser session when entering an account/profile route in a browser
  useEffect(() => {
    if (
      !pwa.mounted ||
      pwa.isStandalone ||
      pwa.isInstalled ||
      !isAccountRoute(pathname) ||
      loaderActive ||
      hasDismissedInstallPopup()
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (!hasDismissedInstallPopup()) {
        openInstallModal(false);
      }
    }, 550);

    return () => {
      window.clearTimeout(timer);
    };
  }, [pwa.mounted, pwa.isStandalone, pwa.isInstalled, pathname, loaderActive]);

  // Escape dismissal when modal is open
  useEffect(() => {
    if (!pwa.isModalOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeInstallModal(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pwa.isModalOpen]);

  if (!pwa.isModalOpen || pwa.isStandalone || pwa.isInstalled) {
    return null;
  }

  function handleClose() {
    triggerNavFeedback();
    closeInstallModal(true);
  }

  async function handleDownload() {
    triggerNavFeedback();
    const outcome = await triggerPwaDownload();
    if (outcome === "accepted") {
      showToast({ message: "Installing BerryJob…", tone: "success" });
    }
  }

  const iconSrc = theme === "dark" ? "/icons/192-dark" : "/icons/192-light";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-overlay/50 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-app-title"
        className="animate-fg-fade relative w-[min(19.5rem,calc(100vw-2rem))] rounded-[28px] border border-border bg-surface px-6 pb-6 pt-8 text-center shadow-card"
      >
        <div className="absolute right-3.5 top-3.5">
          <HapticBox overlayClassName="rounded-full" onTap={handleClose}>
            <button
              type="button"
              data-feedback="custom"
              onClick={handleClose}
              aria-label="Close download prompt"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-secondary text-text-muted transition-colors hover:bg-surface-tertiary hover:text-text-primary"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </HapticBox>
        </div>

        <Image
          src={iconSrc}
          alt="BerryJob app icon"
          width={64}
          height={64}
          unoptimized
          className="mx-auto h-16 w-16 rounded-[18px] border border-border shadow-card"
        />

        <h2
          id="install-app-title"
          className="mt-4 font-display text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-text-darkest"
        >
          Berry<em className="italic-accent text-accent">Job</em>
        </h2>

        <p className="mt-1.5 text-xs text-text-muted">Phone &amp; desktop</p>

        <HapticBox
          className="relative mt-5 block w-full"
          overlayClassName="rounded-full"
          onTap={() => {
            void handleDownload();
          }}
        >
          <button
            type="button"
            data-feedback="custom"
            onClick={() => {
              void handleDownload();
            }}
            className="landing-button-primary w-full gap-2"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download the app</span>
          </button>
        </HapticBox>

        {pwa.showFallbackHint && (
          <p className="animate-fg-fade mt-3 rounded-xl border border-border bg-surface-secondary px-3 py-2.5 text-xs leading-5 text-text-secondary">
            <FallbackHintText platform={pwa.platform} />
          </p>
        )}
      </div>
    </div>
  );
}
